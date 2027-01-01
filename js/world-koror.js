// WORLD — Koror, Palau: the wooded islet beside the causeway and the mangroves in the lagoon's shallows (docs/proge/koror.md, »Laguna«)
// Sources (our own research for this track, no other track's package): OpenStreetMap's coastline (natural=coastline, the closed ring of the
// islet north of the causeway between Koror and Malakal, ~3.2 ha); the Copernicus DEM GLO-30 (its ground, up to 24 m); ESA WorldCover 2021
// (10 m: tree cover and mangrove, class 95) and the global canopy height map of 2020 (10 m, the trees' heights). Drawn: the islet's mud
// fringe and its mangrove rim (its ground and its forest are the game's own, but for what of it the game's sea covers), and within 150 m
// of the road the mangrove stands WorldCover maps, in the shallow water and on the low ground by it (one stand a 10 m cell: its crown low,
// flat and dark on arching prop roots, the roots only near the road; on the low ground in place of the shared trees).
// Moved by -230 m in x, +100 m in z on 23. 12. 2026: the data had been cut round another origin than the road's (91 buildings of
// OpenStreetMap against the track's own give the shift; the islet stood at 1.0 km instead of 1.2-1.4 km, on land already drawn).
// Also here since 23. 12. 2026 (the owner's choices and the errors the track's list proves by a source): the sheds of the industrial land,
// light walls, big doors, a low sheet-metal roof; the grass a light green; no ground under the bridge's deck; the houses the game's wider
// road would cut, moved back from it (below, »the sheds and the houses by the road«). Hooked by wrapping PL_LOOK.koror.pre and .extra; loaded after js/world-prelaz.js. Graphics only: the game's ground, the
// sea, the road, its barriers and the driving are untouched; drawn into the scenery chunks (scen.get): no new draw calls, only vertices.
// The horizon (below, »the horizon«): the islands round Koror out to 12 km from the same DEM, in the shared far view's one mesh.
// The scrub on the small islet at 1.04-1.08 km, left (23. 12. 2026): OpenStreetMap 655299343 and the canopy map of Meta / WRI; its ground is laid by
// js/world-realizem15-koror.js. WorldCover has that islet as water; OSM, the DEM and the canopy map agree that it is land.
// Not drawn, said in the pull request: the other ring of OSM's coastline that WorldCover maps as water (a reef flat, under 0.7 m); a stand
// where the game's ground is more than 2.5 m above the sea (the shared trees stand there) or within 4 m of the road's barrier.
// Assumed and said so in the pull request: the islet's shore at 0.35 m above the sea, the ground rising to the DEM's over its first 14 m
// inland and falling to 1.8 m under the water over 6 m outside, laid down to the road within ~20 m of it (under its verge within 2 m); a stand's crown from the canopy height (2.5–5 m wide, its top at the height
// the map gives, no lower than 2 m); the colours by eye from the land cover (no picture of the place used).
// Data: © OpenStreetMap contributors, ODbL 1.0; Copernicus DEM © DLR / Airbus (ESA); ESA WorldCover 2021, CC BY 4.0; canopy height
// © ETH Zürich (global canopy height 2020), CC BY 4.0; the small islet's: High Resolution Canopy Height Maps, Meta and World Resources Institute,
// CC BY 4.0 (README.md, »Zasluge«).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.koror) return;
  const API = World.api, L = API.PL_LOOK.koror;
  const { box, caGround, caH, clamp, gable, lerp, rpHash, sstep, vrNear } = API;

  // the islet's ring (OSM, x, z in the game's metres: the start line at 0, 0; x east, z south)
  const RING = [-1135.4, 736.0, -1070.3, 742.8, -1056.9, 735.4, -1033.8, 713.1, -1012.2, 649.5, -1021.7, 626.9, -1037.4, 588.9, -1037.6, 570.8, -1071.2, 550.4, -1083.3, 546.3, -1112.0, 537.7, -1144.3, 514.8, -1152.0, 517.7, -1155.8, 533.9, -1172.3, 567.3, -1206.5, 605.1, -1225.4, 638.9, -1229.9, 666.9, -1221.9, 677.5, -1201.8, 686.3, -1172.4, 690.4, -1160.3, 689.8, -1160.0, 695.4, -1166.8, 701.0, -1167.1, 706.6, -1152.3, 724.3];
  // its ground: the DEM at 20 m (nodes from x0, z0; a byte a node, metres × 4)
  const G = { x0: -1250, z0: 480, nx: 13, nz: 15, b64: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwQEAgAAAAAAAAAAAAgNDgcDAgEAAAAAAAARHCMVCwcDAAAAAAEEHDBAKxkMBQAAAAEECypEWkAoEgcBAAADCxc5UWBMMxgNBQEAAwsWMkhYSDIXDAQAAAIIECM1RjsqFAgBAAAABg4RGCIfGhIIAAAAAAMIBggODw8NBQAAAAAAAAABBAYGBQIAAAAAAAAAAAECAgIAAAAAAAAAAAAAAAAAAAAA' };
  // its canopy: 10 m cells (from x0, z0; a byte a cell, the canopy's metres, + 128 where WorldCover maps mangrove)
  const C = { x0: -1240, z0: 500, nx: 24, nz: 26, b64: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQAAAAAAAAAAAAAAAAAAAAAAAAAAAABAgEAAwQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQIEAwEAAAAAAAAAAAAAAAAAAAMBAQEEAQEEAQMBAAAAAAAAAAAAAAABBQYHBwgIBwUBAAQDAwMBAAAAAAAAAAAFCAgICQkIBwYDAAADAgYCAAAAAAAAAAIJCwoKCwkJBwcFAAACBwUBAAAAAAAAAAUKjQ4ODgsICAgEAAAEBwIAAAAAAAAAA4iJjJCQDwwIBwcEAAAGBQAAAAAAAAAABYeKjpCQDQoIBwcEAAAEAgAAAAAAAAEFh4eMj5GPCwkJCAkFAQABAAABAAAAAAMGiImMkJGNCgoJiAgFBQMAAAAAAAAAAAMEh4qJkZGNDAuIhwYEBwMAAAAAAAAAAAEChoqKjY+NjIqIBgUFBQEAAgEAAAAAAAAChYeIiY6Oi4kJBwUFAwAAAAEAAAAAAAAAgoSIiIiMjIgIBQMDAQAAAAQCAAAAAAAAAICCgoCFiYUGAwMAAAADBAQCAAAAAAAAAAAAgICFiYMAAAAAAAYIBYKAgIAAAAAAAAAAAAABBocEAQAAAwuIgoGAgAAAAAAAAAAAAAAAAQQHAgABBYmEgIAAAAAAAAAAAAAAAAAAAAAAAAAAAQSBgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA' };
  // the mangrove cells within 150 m of the road (10 m cells of WorldCover's grid from x0, z0, nx a row): the cell's index as an unsigned
  // LEB128 delta from the one before, then its canopy's metres
  const M = { x0: -1660, z0: -70, nx: 160, cell: 10, b64: 'uCAHogEDnwEFnwEJqkYEAQEBAZ4BCAEDAQABAAEAmwEGAQkBBAEAAQCdAQIBAgEAngEAAQDEAgkBB54BCgEJAQcBAwEAmwEGAQgBBwEGAQQBAgEAnAEGAQQBBAEEnQEEAQQBAJ4BAwkBAQEBAQEBAQEBAZIBAQgDAQIBBAEGAQYBBwEGAQUBBAECAQABAAEBAQIBA4oBAAkEAQUBCAEIAQoBCgEIAQcBBQEBAQABBAEFAQWSAQUBBAEFAQsBCgEMAQsBCgEJAQUBBQEFAQcBBwEJkgECAQUBBwELAQoBCwEKAQoBBwEHAQkBCgEKAQsBDAELkQEDAQUBAwEHAQcBBwEHAQcBBwEHAQkBCgELAQwBDAEMAQuRAQUBBwEGAQMBBAEEAQUBBgEIAQkBCgELAQsBDAEMAQoBBpABBgEHAQcBBAEFAQcBBwEGAQcBCQEKAQkBCQEKAQoBCQEGkAEHAQcBCQEGAQgBCgEKAQoBBwEIAQgBCAEIAQkBCQEHAQYBCI8BBwEIAQkBCQELAQoBCwEJAQgBBwEHAQYBBwEHAQcBBAEHAQgBCI8BCQEJAQoBCgEKAQoBBAEEAQUBBQEGAQUBBgEEAQUBBgEHAQgBB40BAgEIAQkBCAEJAQkBBwECAQEBAwEEAQMBBAEGAQUBBgEHAQcBBgEFkAEJAQcBBwEIAQYBAgECAQIBAQEDAQYBBQEHAQcBBgEEAQMBApABBgEJAQgBBgEEAQMBBAEEAQQBBgEHAQYBBQEEAQMBBAEEAQSQAQgBCAEGAQYBBQEFAQMBAwEFAQUBBQEDAQIBAgEDAQMBBJABBAEHAQUBBQEGAQUBBQEFAQQBAwEDAQMBAgECAQMBBAEEAQWPAQABAwEFAQUBBAEFAQYBBAEDAQIBAgECAQEBAQEDAQMBAwEDkAEBAQMBBgEGAQcBBgEDAQIBAQEBAQEBAQEBAQIBAgECAQKRAQABBgEIAQcBBQEEAQMBAQEAAQABAAEAAQABAQEBAQKIAQELBgEFAQQBAwECAQEBAAEAAQABAAEAAQABAAEAAQCGAQABAwECCgQBBQEDAQIBAQEAAQABAAEAAQABAAEAAQABAAEAhQEBAQMBBgEHCwMBAgECAQEBAAEAAQABAAEAAQABAAEAAQABAIQBAgEEAQcBCQEKCwMBAQECAQIBAQEBAQEBAQEAAQABAAEAAQABAAEAggEBAQQBBgEHAQoBCwEJAQYJAwECAQMBAwEAAQEBAAEAAQABAAEAAQABAAEAAQCBAQIBBAEGAQcBCAEIAQgBBAEDCQQBAwEDAQIBAQEAAQABAAEAAQABAAEAAQABAAEAAQCAAQYBBwEIAQkBCAEFAQIBAQEBCgMBAgECAQEBAAEAAQABAAEAAQABAAEAAQABAAEAgQEIAQkBCwELAQYBAgEACwMBBAEDAQEBAAEAAQABAAEAAQABAAEAAQABAAEAAQCBAQoBCwENAQoBAgwEAQUBBAECAQEBAAEAAQABAAEBAQABAAEAAQABAAEAAQCAAQoBCwEMAQgBAQEADQQBAwECAQEBAAEAAQABAAEBAQABAAEAAQABAAEAgAEKAQoBCQEGEAMBAgECAQEBAAEAAQEBAQEBAQEBAAEAAQEBAQEAgAELAQkTAgEBAQEBAAEAAQEBAgEBAQEBAQEBAQEBAYABCgEHEwMBAQEBAQABAAEBAQEBAgEBAQEBAQEBAQGAAQoBBxQCAQEBAQEAAQEBAQEBAQEBAQEAAQEBAQEBgAEHAQMTAwECAQIBAQEBAQEBAQEBAQABAAEAAQABAIABCQEGEwMBBAEDAQIBAQEBAQABAAEAAQABAAEAAQABAIABChMCAQMBAwEDAQIBAQEAAQABAAEAAQABAAEAAQCAAQsBCBMBAQIBBAEEAQIBAQEAAQABAAEAAQABAAEAgQEJFAABAAECAQIBAgEAAQABAAEAAQABAAEAAQCAAQkUCAEFAQABAQECAQIBAAEAAQABAAEAAQABAIEBCAEGFAQBAQEAAQEBAQEAAQABAAEAAQABAIEBCwEKGgABAAEAAQABAAEAgQENBQABAAEAAQATAAEAAQABAAEAggEMBAABAAEAAQABAAEAAQABAAEAAQABAQEBAQwBDQEMCAEBAAEAAQABAIIBDAQCAQABAQEAAQABAAEAAQABAAEBAQIBAAEKAgwBCQcBAQABAAEAAQCCAQwBCQMFAQQBAwEAAQABAAEAAQABAAEAAQEBAAEJAgwBCggCAQEBAAEAgwEKBAcBBAEAAQABAAEAAQABAAEAAQEBAAEIAwsIAwEDAQEBAIMBDAELAQkCBwEDAQABAAEAAQABAAEAAQABAQEBDQMBAgEBAQGCAQ4BDAEKBAEBAAEAAQABAAEAAQABAQ8EAQMBAoIBDQELAQoEAwEAAQABAAEAAQABAQEEEAUBBIEBDgEOAQsBCggAAQABAQEEEAUBBYEBDgEPAQwBDAgAAQABAgECEAQBBYABDQEPAQ8BDQEMAwYFAAECAQQSBYABDQEPAQ8BDAELAQsBCgEImQENAQ4BDQELAQoBCgEJAQuYAQwBDgENAQwBCgEJAQsBDAENAQ4BDpYBDAEOAQwBCwEMAQwBDgEPAQ8BDgEOAQQBAZMBCQELAQwBDAENAQ4BDAENAQ0BDwEPAQwBAwEBkgEHAQkBCgEMAQ4BDwEPAQ0BDAENARABDwEMAQoBCJEBBwEGAQcBCgEMAQ4BEAEPAQ4BDwEPAQ8BDgELAQgBBpABBgEGAQYBBgEIAQoBCwEOAQ0BDQENAQ0BDQELAQkBB5ABBwEGAQUBBgEGAQcBCQEKAQwBCwEMAQsBCgEKAQcBBpABCQEGAQUBBgEGAQYBBwEHAQgBCwEKAQoBCAEHAQYBBZABCwEJAQcBBwEHAQcBBgEHAQYBCQEMAQkBCQEIAQkBBpABDQELAQkBCAEIAQgBBwEIAQYBBwEMAQsBBwEIAQkBB5ABDwEOAQsBCQEIAQcBCAEJAQcBBgEMAQwBCQEHkwEPAQ8BCwEJAQgBBwEHAQkBBgEHAQmWAQ4BDwELAQoBCAEHAQgBCAEGAQSXAQ4BEAEOAQ0BCQEIAQcBBQEEAQWXAQwBDwEPAQ0BCgEIAQUBAwEElwEDAQcBCwENAQsBCQEGAQWbAQgBCgEJAQYBBZwBCQEJnQEJAwigAQk=' };

  const bytes = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const n = RING.length / 2;
  const near = (p) => { const nn = vrNear(p[0], p[2]); return nn.i >= 0 ? nn.dd : 1e9; };   // (beyond the road's barrier)
  // the signed distance to the ring (positive inside)
  const sdist = (x, z) => {
    let inside = false, best = 1e9;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = RING[2 * i], zi = RING[2 * i + 1], xj = RING[2 * j], zj = RING[2 * j + 1];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
      const ex = xj - xi, ez = zj - zi, t = clamp(((x - xi) * ex + (z - zi) * ez) / (ex * ex + ez * ez), 0, 1), d = Math.hypot(x - xi - t * ex, z - zi - t * ez);
      if (d < best) best = d;
    }
    return inside ? best : -best;
  };
  let gB = null, cB = null;
  const demH = (x, z) => {   // the DEM's ground, bilinear
    const fx = clamp((x - G.x0) / 20, 0, G.nx - 1.001), fz = clamp((z - G.z0) / 20, 0, G.nz - 1.001), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
    const a = gB[j * G.nx + i], b = gB[j * G.nx + i + 1], c = gB[(j + 1) * G.nx + i], d = gB[(j + 1) * G.nx + i + 1];
    return lerp(lerp(a, b, u), lerp(c, d, u), v) / 4;
  };
  const SHORE = 0.35, DEEP = -1.8, RISE = 14, SKIRT = 6;
  let SEA = 0;   // (the sea's level in the world's heights: P.sea, the start line at 0)
  const isleH = (x, z, sd) => SEA + (sd >= 0 ? lerp(SHORE, Math.max(demH(x, z), 1.2), sstep(0, RISE, sd)) : lerp(SHORE, DEEP, sstep(0, SKIRT, -sd)));

  // colours (by eye from the land cover): the wet mud at the waterline, the forest floor, the crowns of the forest and of the mangrove, its roots
  const MUD = [0.34, 0.3, 0.22], MUDW = [0.24, 0.22, 0.17], FLOOR = [0.17, 0.27, 0.11];
  const FOREST = [[0.17, 0.26, 0.12], [0.215, 0.31, 0.14], [0.145, 0.22, 0.108], [0.25, 0.34, 0.165]];
  const MANG = [[0.18, 0.25, 0.122], [0.208, 0.278, 0.134], [0.16, 0.225, 0.112]], ROOT = [0.33, 0.3, 0.25];

  // a low crown: a flattened dome of 7 + 7 points round a top, smooth normals (28 triangles)
  // within 90 m of the road (not on NIZKA) the dome is only the dark heart and the crown is a heap of uneven clumps, one on top and the others round its near side, uneven in reach,
  // height and green; a clump is a few bent shields of leaves facing out of it, their rims long and short and hanging, light on top and dark at the foot, with single leaves
  // breaking the outline (the eleventh round: as the coast's trees on the photographs; in the tenth the clumps were domes and the shore a row of balls)
  // (the clumps' leaves are painted by the shader, js/world-koror-obala.js 's': 86 long is a heart, 88 to 70 a shield from its middle to its rim, over 90 a leaf; a normal that points up is ground to the wheels,
  // js/vzmetenje.js, so they are written downwards and turned in the shader)
  function crown(g, cx, cy, cz, r, ry, col, h) {
    const near1 = vrNear(cx, cz), dd = near1.dd, leafy = API.LOD.tier !== 0 && near1.i >= 0 && dd < 90;
    let N = 7;
    if (leafy) {
      const Q = API.T, j = Math.max(0, near1.i - 8), av = Math.atan2(Q.pz[j] - cz, Q.px[j] - cx), vx = Math.cos(av), vz = Math.sin(av);   // (towards the eye, ~16 m before it on the road)
      const K = dd < 18 ? 6 : dd < 45 ? 5 : 3, SP = dd < 18 ? 4 : 3, S = dd < 18 ? 46 : dd < 45 ? 11 : 0, L = [];
      for (let k = 0; k < K; k++) {
        const f = (q) => rpHash(h + 7 * k, q), up = !k && K > 3, R = r * (up ? 0.5 : K > 3 ? 0.34 + 0.24 * f(71) : 0.52 + 0.16 * f(71)), H = ry * (up ? 0.66 : 0.56 + 0.26 * f(72));
        const a = av + (K > 3 ? ((k - 1 + 0.7 * (f(73) - 0.5)) / (K - 2) - 0.5) * 4.2 : ((k + 0.5 * (f(73) - 0.5)) / 2 - 0.5) * 3), o = up ? r * 0.14 : r * (0.82 + 0.34 * f(74)) - R;
        const X = cx + Math.cos(a) * o, Y = up ? cy + ry - H : cy + ry * (0.5 * f(75) - 0.3), Z = cz + Math.sin(a) * o, v = 0.6 + 0.36 * f(76), w = f(77), c0 = [col[0] * v * (0.86 + 0.2 * w), col[1] * v * 0.98, col[2] * v * (1.1 - 0.16 * w)];
        const nr = (p, m) => { const x = (p[0] - X) / R, y = (p[1] - Y) / H, z = (p[2] - Z) / R, l = m / (Math.hypot(x, y, z) || 1); return [x * l, -Math.max(y * l, 4), z * l]; };
        const inn = [X, Y - H * 0.5, Z], ct = [c0[0] * 1.26, c0[1] * 1.2, c0[2] * 1.06], c2 = sh(c0, 0.34), hue = (p, e) => { const t = clamp((p[1] - Y) / H * 0.55 + 0.45, 0, 1); return [0, 1, 2].map(i => lerp(c2[i], ct[i], t) * e); };
        for (let q = 0; q < SP; q++) {
          const e = (i) => rpHash(h + 13 * k + 3 * q, i), y = q ? 0.08 + 0.42 * e(78) : 0.9, t = Math.sqrt(1 - y * y), b = q ? a + ((q - 1) / (SP - 2) - 0.5) * 2.6 + 0.8 * (e(79) - 0.5) : a + 3 * e(79), cb = Math.cos(b), sb = Math.sin(b), ro = R * (0.66 + 0.3 * e(80)), M = 5, rim = [];
          const at = (u, v, w) => [X + cb * t * (R * 0.74 + w) - sb * u + cb * y * v, Y + y * (H * 0.8 + w) - t * v * H / R - 0.12 * Math.hypot(u, v), Z + sb * t * (R * 0.74 + w) + cb * u + sb * y * v];
          for (let i = 0; i < M; i++) { const s = (i + 0.5 * (e(90 + i) - 0.5) + e(81)) / M * 6.2832, o = ro * (i & 1 ? 0.56 + 0.28 * e(95 + i) : 0.96 + 0.42 * e(95 + i)), p = at(Math.cos(s) * o, Math.sin(s) * o, -o * (0.18 + 0.3 * e(100 + i))); rim.push([p, nr(p, 70), hue(p, 0.8 + 0.3 * e(105 + i))]); }
          const c = at(0, 0, ro * 0.12), nc = nr(c, 88), cc = hue(c, 1.04); for (let i = 0; i < M; i++) { const A = rim[i], B = rim[(i + 1) % M]; g.triON(c, A[0], B[0], nc, A[1], B[1], inn, cc, A[2], B[2]); }
        }
        L.push([X, Y, Z, R, H, c0]);
      }
      for (let k = 0; k < S; k++) {   // the sprays: out and up from the clumps' upper sides, their flat side towards the road
        const f = (q) => rpHash(h + 5 * k, q), [X, Y, Z, R, H, c0] = L[k % K], a = av + (f(81) - 0.5) * 4, y = 0.05 + 0.85 * f(82), s = Math.sqrt(1 - y * y), c = Math.cos(a), d = Math.sin(a), l = R * (0.36 + 0.26 * f(83)), w = l * 0.3;
        let D = [c * s + 0.5 * (f(84) - 0.5), 0.35 + 0.6 * y, d * s + 0.5 * (f(85) - 0.5)], V = [vx + 0.9 * (f(86) - 0.5), 0.35 * f(87), vz + 0.9 * (f(88) - 0.5)]; const dl = Math.hypot(...D); D = D.map(e => e / dl);
        let W = [D[1] * V[2] - D[2] * V[1], D[2] * V[0] - D[0] * V[2], D[0] * V[1] - D[1] * V[0]]; const wl = Math.hypot(...W) || 1; W = W.map(e => e / wl * w);
        const P = [X + c * s * R * 0.9, Y + y * H * 0.92, Z + d * s * R * 0.9], at = (t, o, e) => [P[0] + D[0] * l * t + W[0] * o, P[1] + D[1] * l * t + W[1] * o + e * l, P[2] + D[2] * l * t + W[2] * o];
        const n = (t, o) => [c * (100 + 40 * t), -200 - 50 * o, d * (100 + 40 * t)], un = [P[0] - V[0] * 9, P[1] - V[1] * 9, P[2] - V[2] * 9], t1 = 1 + 0.46 * f(89), lt = [c0[0] * t1 * 1.1, c0[1] * t1 * 1.06, c0[2] * t1], dk = sh(lt, 0.6), tp = [lt[0] * 1.28, lt[1] * 1.18, lt[2] * 1.1];
        const a0 = at(-0.12, 0, 0), a1 = at(0.45, 1, 0.05), a2 = at(0.45, -1, 0.05), a3 = at(1, 0, -0.1);
        g.triON(a0, a1, a2, n(0, 0), n(0.5, 1), n(0.5, -1), un, dk, lt, lt); g.triON(a1, a3, a2, n(0.5, 1), n(1, 0), n(0.5, -1), un, lt, tp, lt);
      }
      r *= 0.66; ry *= 0.74; col = sh(col, 0.45); if (dd >= 45) N = 5;
    }
    const top = [cx, cy + ry, cz], rows = [], nz = API.LOD.tier === 0;   // (nz: the dome is all there is to see of it, so its outline is uneven)
    for (let q = 0; q < 2; q++) {
      const a0 = rpHash(h, q) * 0.9, y = q ? cy - ry * 0.35 : cy + ry * 0.55, rr = r * (q ? 0.92 : 0.72), row = [];
      for (let k = 0; k < N; k++) { const a = a0 + k / N * Math.PI * 2, u = rpHash(h + k, q + 3), w = rr * (nz ? 0.68 + 0.64 * u : 0.85 + 0.3 * u); row.push([cx + Math.cos(a) * w, y + (rpHash(h + k, q + 7) - 0.5) * ry * (nz ? 0.66 : 0.3), cz + Math.sin(a) * w]); }
      rows.push(row);
    }
    const bot = [cx, cy - ry * 0.6, cz], inn = [cx, cy, cz];
    const M = leafy ? 86 : API.LOD.tier ? 1 : 100;   // (100 on NIZKA: its own leaves, listi in js/world-koror-obala.js)
    const nrm = (p) => { const x = (p[0] - cx) / r, y = (p[1] - cy) / ry, z = (p[2] - cz) / r, l = (Math.hypot(x, y, z) || 1) / M; return [x / l, M > 1 ? -Math.max(y / l, 4) : y / l, z / l]; };
    const lit = (p) => sh(col, 0.78 + 0.32 * clamp((p[1] - cy) / ry * 0.5 + 0.5, 0, 1));
    const T = (a, b, c) => g.triON(a, b, c, nrm(a), nrm(b), nrm(c), inn, lit(a), lit(b), lit(c));
    for (let k = 0; k < N; k++) {
      const k1 = (k + 1) % N, a = rows[0][k], b = rows[0][k1], c = rows[1][k], d = rows[1][k1];
      T(top, a, b); T(a, c, d); T(a, d, b); T(c, bot, d);
    }
  }
  // an arching prop root from the crown's underside down to the mud: two bends, a three-sided stalk
  function root(g, x0, y0, z0, x1, y1, z1, w, col) {
    const P = [[x0, y0, z0], [lerp(x0, x1, 0.55), y0 + 0.25, lerp(z0, z1, 0.55)], [x1, y1, z1]];
    const ring = (p, s) => [0, 1, 2].map(k => { const a = k / 3 * Math.PI * 2; return [p[0] + Math.cos(a) * w * s, p[1], p[2] + Math.sin(a) * w * s]; });
    const R = [ring(P[0], 1), ring(P[1], 0.9), ring(P[2], 0.7)];
    for (let q = 0; q < 2; q++) {
      const inn = [(P[q][0] + P[q + 1][0]) / 2, (P[q][1] + P[q + 1][1]) / 2, (P[q][2] + P[q + 1][2]) / 2];
      for (let k = 0; k < 3; k++) { const k1 = (k + 1) % 3; g.quadO(R[q][k], R[q][k1], R[q + 1][k1], R[q + 1][k], sh(col, 0.85 + 0.15 * k), inn); }
    }
  }

  // the islet's ground, laid down to the road within ~20 m of it (the DEM's hill would stand over the causeway as a wall)
  function isleY(x, z, sd) {
    const y = isleH(x, z, sd), nn = vrNear(x, z);
    return nn.i >= 0 ? Math.min(y, nn.h - 0.8 + 0.5 * Math.max(0, nn.dd - 2)) : y;   // (under the verge within 2 m of the barrier: the game's own ground meets it there)
  }

  // the islet: its shore on a 6 m grid over the ring and the skirt beyond it; inland it dives under the game's own ground, which lies there
  // (kept only where the game's sea covers it)
  function islet(scen) {
    const S = 6, x0 = Math.min(...RING.filter((_, i) => !(i & 1))) - SKIRT - S, x1 = Math.max(...RING.filter((_, i) => !(i & 1))) + SKIRT + S;
    const z0 = Math.min(...RING.filter((_, i) => i & 1)) - SKIRT - S, z1 = Math.max(...RING.filter((_, i) => i & 1)) + SKIRT + S;
    const nx = Math.ceil((x1 - x0) / S) + 1, nz = Math.ceil((z1 - z0) / S) + 1, V = [], D = [], O = [];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = x0 + i * S + (rpHash(i, j) - 0.5) * 1.5, z = z0 + j * S + (rpHash(j, i + 50) - 0.5) * 1.5, sd = sdist(x, z), cg = caGround(x, z);
      let y = isleY(x, z, sd); if (sd > 2 && cg > SEA + 0.3) y = lerp(y, Math.min(y, cg - 0.5), sstep(2, 7, sd));
      const nn = vrNear(x, z);
      V.push([x, y, z]); D.push(sd); O.push(y > cg + 0.05 && !(sd < 0 && cg > SEA) && !(nn.i >= 0 && nn.dd < 1.5));   // (not over the road's verge: the islet's tip meets the causeway; its skirt not over the game's own land)
      const t = sstep(0.5, 9, sd), m = rpHash(i + 9, j + 4);
      V[V.length - 1].c = sd < 0 ? MUDW : sd < 2 ? mix(MUDW, MUD, sd / 2) : mix(sh(MUD, 0.9 + 0.2 * m), sh(FLOOR, 0.85 + 0.3 * m), t);
    }
    for (let j = 0; j + 1 < nz; j++) for (let i = 0; i + 1 < nx; i++) {
      const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1;
      if (Math.max(D[a], D[b], D[c], D[d]) < -SKIRT) continue;   // (all of it out in the water)
      if (!(O[a] || O[b] || O[c] || O[d])) continue;             // (under the game's own ground (the causeway's fill) or on the verge)
      const g = scen.get(V[a][0], V[a][2]);
      g.quadUp(V[a], V[b], V[d], V[c], [V[a].c, V[b].c, V[d].c, V[c].c]);
    }
    // its forest: a crown a 10 m cell inside the ring, two where the canopy is tall; the mangrove's along its rim, roots on the mud
    let k = 0;
    for (let j = 0; j < C.nz; j++) for (let i = 0; i < C.nx; i++) {
      const v = cB[j * C.nx + i], h = v & 127, mg = v >= 128, cx = C.x0 + (i + 0.5) * 10, cz = C.z0 + (j + 0.5) * 10;
      const sd = sdist(cx, cz); if (sd < (mg ? -3 : 2) || near([cx, 0, cz]) < 5) continue;
      const tall = Math.max(h, mg ? 3 : 5), many = !mg && tall > 9 ? 2 : 1;
      for (let q = 0; q < many; q++, k++) {
        const x = cx + (rpHash(k, 11) - 0.5) * 7, z = cz + (rpHash(k, 12) - 0.5) * 7, sx = sdist(x, z); if (sx < (mg ? -4 : 1.5)) continue;
        const cg = caGround(x, z), gy = Math.max(isleY(x, z, sx), cg); if (!mg && cg > SEA + 0.4) continue;   // (the shared forest stands there)
        const top = gy + tall * (0.85 + 0.25 * rpHash(k, 13));
        const g = scen.get(x, z), dn = near([x, 0, z]);
        if (mg) {
          const r = clamp(2.5 + tall * 0.3, 2.5, 5), ry = r * 0.42; if (dn < r + 2.5) continue;   // (no crown over the road)
          const cy = Math.max(top - ry, gy + 1.6 + ry * 0.5);
          crown(g, x, cy, z, r, ry, MANG[k % 3], k);
          if (sx < 4) for (let a = 0; a < 3; a++) { const an = rpHash(k, a + 20) * 6.28, rr = r * 0.75; root(g, x + Math.cos(an) * r * 0.25, cy - ry * 0.4, z + Math.sin(an) * r * 0.25, x + Math.cos(an) * rr, Math.min(gy, SEA + SHORE) - 0.4, z + Math.sin(an) * rr, 0.09, ROOT); }
        } else {
          const r = clamp(2.8 + tall * 0.22, 3, 6.5) * (many > 1 ? 0.8 : 1); if (dn < r + 3) continue;
          const ry = r * (0.55 + 0.15 * rpHash(k, 14)), cy = Math.max(top - ry, gy + ry * 0.6);
          crown(g, x, cy, z, r, ry, sh(FOREST[k % 4], 0.9 + 0.2 * rpHash(k, 15)), k);
          if (sx < 9) root(g, x, gy - 0.2, z, x + 0.1, cy - ry * 0.3, z + 0.1, 0.18, sh(ROOT, 0.8));   // (the trunks show only along the shore)
        }
      }
    }
  }

  // the mangrove cells within 150 m of the road: f(x, z, the canopy's height, the cell's number)
  function eachStand(f) {
    const mb = bytes(M.b64); let p = 0, idx = 0, k = 0;
    while (p < mb.length) {
      let dl = 0, sft = 0, b; do { b = mb[p++]; dl |= (b & 127) << sft; sft += 7; } while (b & 128);
      idx += dl; const h = mb[p++], i = idx % M.nx, j = Math.floor(idx / M.nx); k++;
      f(M.x0 + (i + 0.5) * 10 + (rpHash(k, 31) - 0.5) * 5, M.z0 + (j + 0.5) * 10 + (rpHash(k, 32) - 0.5) * 5, h, k);
    }
  }
  const LOW = 8;   // (metres above the sea: the highest ground a stand is drawn on. Mangroves stand at the tide line; GLO-30 is a model of the surface, so under them it holds up to their crowns, 3-8 m)
  let onLand = new Set(), floor = new Map();
  // the floor of the stands on land, 0 to 1 at x, z: dark tidal mud under the crowns instead of a mown lawn (the tenth round; L.gcol in js/world-koror-obala.js)
  const FC = 8;
  L.mang10 = (x, z) => { const a = Math.floor(x / FC), b = Math.floor(z / FC); let d = 99;
    for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) for (const p of floor.get(i + ',' + j) || []) d = Math.min(d, Math.hypot(x - p[0], z - p[1]));
    return 1 - sstep(4, 7.5, d); };
  // the stands on the low ground: their room, so no shared tree grows in them (before the terrain: caH, not the grid)
  function standRoom(exclPush, taken) {
    onLand = new Set(); floor = new Map();
    eachStand((x, z, h, k) => { const gy = caH(x, z); if (gy <= SEA + 0.4 || gy > SEA + LOW || sdist(x, z) > -3) return;
      const nn = vrNear(x, z); if ((nn.i >= 0 && nn.dd < 4) || taken(x, z)) return; onLand.add(k); exclPush(x, z, 6);
      const c = Math.floor(x / FC) + ',' + Math.floor(z / FC); if (!floor.has(c)) floor.set(c, []); floor.get(c).push([x, z]); });
  }
  // a pond's cells (the thirteenth round; until then their crowns stood on its floor, 3.5 m under its water, and none was seen): low mangroves in a belt along the water's edge, hanging over
  // it, with gaps, and a few a little way out; the middle stays open water, as OpenStreetMap draws it (the land cover has the whole pond as mangrove, 0 m high)
  function rim(g, x, z, k, h) {   // (g: the scenery; h the water's level; true: the cell's own stand out in the water as well)
    let d = 0, a = 0; out: for (d = 1; d <= 11; d += 2) for (a = 0; a < 6.2; a += 0.5236) if (caGround(x + Math.cos(a) * d, z + Math.sin(a) * d) > h) break out;
    if (d > 11) return false;
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let q = 0; q < 3; q++) { const f = (i) => rpHash(k, 60 + 3 * i + q); if (f(0) < 0.16) continue;
      const t = (q - 1 + 0.5 * (f(1) - 0.5)) * 3.5, px = x - sa * t, pz = z + ca * t, r = 1.6 + 1.9 * f(2) * f(2) + 0.5 * f(4); let e = Math.max(0, d - 3); while (e < d + 4 && caGround(px + ca * e, pz + sa * e) < h - 0.15) e += 0.5;
      const o = e - 0.6 - 1.6 * f(5) * f(5), X = px + ca * o, Z = pz + sa * o, n = vrNear(X, Z); if (n.i < 0 || n.dd < r + 2) continue;
      crown(g.get(X, Z), X, h + 0.15 + r * 0.5, Z, r, r * 0.62, sh(MANG[(k + q) % 3], 0.9 + 0.2 * f(3)), 3 * k + q + 9000); }
    return d < 8 && rpHash(k, 75) > 0.5;
  }
  // the stands in the shallow water (where the game's ground lies under the sea) and on the low ground by it
  function stands(scen, excluded) {
    eachStand((x, z, h, k) => {
      const dry = onLand.has(k), gy = caGround(x, z); if ((!dry && gy > SEA + 0.4) || sdist(x, z) > -3) return;   // (dry land: the shared trees stand there; the islet's rim: drawn above)
      const nn = vrNear(x, z), dd = nn.i >= 0 ? nn.dd : 1e9; if (dd < 4 || (!dry && excluded && excluded(x, z))) return;
      const W = API.vrWater(x, z), pond = W.L && W.e > -2 && gy < W.h + 0.3 ? W.h : null; if (pond !== null && !rim(scen, x, z, k, pond)) return;
      const y0 = pond !== null ? pond : dry ? Math.max(gy, SEA) : SEA, tall = clamp(h, 2.5, 9), r = Math.min(clamp(2.5 + tall * 0.3, 2.5, 5) * (0.8 + 0.42 * rpHash(k, 37)), dd - 1), ry = Math.min(r * 0.56, tall * 0.5), top = y0 + 0.2 + tall * (0.8 + 0.3 * rpHash(k, 33));
      const cy = Math.max(top - ry, y0 + 0.7 + ry * 0.72), g = scen.get(x, z);
      crown(g, x, cy, z, r, ry, sh(MANG[k % 3], 0.92 + 0.16 * rpHash(k, 34)), k + 1000);
      if (dd < 90 && API.LOD.tier !== 0 && rpHash(k, 38) > 0.35) {   // (a lower one leaning out of most of them: the stands' places are a 10 m grid's)
        const an = rpHash(k, 39) * 6.28, r1 = r * (0.5 + 0.25 * rpHash(k, 46)), x1 = x + Math.cos(an) * r * 0.95, z1 = z + Math.sin(an) * r * 0.95, n1 = vrNear(x1, z1);
        if (n1.i < 0 || n1.dd > r1 + 2) crown(g, x1, y0 + 0.5 + r1 * 0.45, z1, r1, r1 * 0.58, sh(MANG[(k + 1) % 3], 0.95 + 0.2 * rpHash(k, 47)), k + 5000); }
      if (dd < 45) for (let a = 0, n = API.LOD.tier === 0 || dd > 22 ? 4 : 7; a < n; a++) {   // (the prop roots: only where the chase camera sees them)
        const an = (a + rpHash(k, 35)) / n * 6.28, rr = r * (0.55 + 0.4 * rpHash(k, a + 40));
        root(g, x + Math.cos(an) * r * 0.16, cy - ry * 0.4, z + Math.sin(an) * r * 0.16, x + Math.cos(an) * rr, y0 - 0.5, z + Math.sin(an) * rr, 0.09, ROOT);
      }
    });
  }

  // ---- the sheds and the houses by the road ----
  // SHEDS: the big buildings (def.bld's kind 2) inside OpenStreetMap's landuse=industrial (ways 1285810826 and 1285810827 at the start,
  // 1288466006 at 1.5-2.0 km), by their x, z in def.bld. OpenStreetMap has no kind, height or colour of theirs: the look is the owner's
  // choice (light walls, big doors, a low sheet-metal roof), the measures assumed: walls 4.6 m, the roof's rise 0.09 of the width.
  const SHEDS = [104.1, -125, 158.6, -109.5, 205.8, -41.8, 198.5, -51.8, 190.6, -62.3, 182.8, -72.8, 276.8, -113.6, 328.4, -139.3, 303.7, -170.5, 253.9, 139.2, 230.7, 83.6, -1129.7, 1088, -1154.9, 1053.2, -1183.2, 1040.8];
  const S_WALL = [[0.86, 0.85, 0.8], [0.8, 0.83, 0.84], [0.88, 0.84, 0.74]], S_ROOF = [[0.62, 0.65, 0.67], [0.56, 0.6, 0.63], [0.66, 0.67, 0.66]], S_DOOR = [[0.6, 0.64, 0.67], [0.45, 0.58, 0.66], [0.66, 0.66, 0.62]];
  const S_BASE = [0.6, 0.59, 0.56], S_DARK = [0.34, 0.37, 0.4], S_H = 4.6;
  let sheds = [];
  const isShed = (x, z) => { for (let q = 0; q < SHEDS.length; q += 2) if (Math.abs(x - SHEDS[q]) < 0.1 && Math.abs(z - SHEDS[q + 1]) < 0.1) return true; return false; };
  const inRect = (b, x, z, m) => { const c = Math.cos(b.ang), s = Math.sin(b.ang), dx = x - b.x, dz = z - b.z; return Math.abs(dx * c + dz * s) < b.L / 2 + m && Math.abs(dz * c - dx * s) < b.W / 2 + m; };
  const spots = (b, nu, nv) => { const c = Math.cos(b.ang), s = Math.sin(b.ang), o = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = (i / nu - 0.5) * b.L, v = (j / nv - 0.5) * b.W; o.push([b.x + c * u - s * v, b.z + s * u + c * v]); } return o; };
  // the houses the shared builder leaves out because the game's road (10 m and its barriers, wider than the real one) would cut them:
  // OpenStreetMap has them 5-8 m from the road's middle; moved back from it by up to 10 m, as Gudauri's (L.hotels, js/world-prelaz.js)
  function setBack(P, blds, exclPush) {
    const T = API.T; let k = 0;
    for (const [x0, z0, Lb, Wb, ang, h, kind] of T.def.bld || []) { if (Lb < 2 || Wb < 2) continue;
      const b = { x: x0, z: z0, L: Math.min(Lb, 34), W: Math.min(Wb, 20), ang, h, kind };
      const hit = (b) => { for (const [x, z] of [[b.x, b.z], ...spots(b, 1, 1)]) { const q = vrNear(x, z); if (q.i >= 0 && q.dd < 1.2) return q; } return null; };
      if (!hit({ ...b, L: Lb, W: Wb })) continue;   // (the shared builder has it, or it stands in the sea)
      let q = hit(b);
      for (let t = 0; t < 4 && q; t++) { const i = q.i, sd = (b.x - T.px[i]) * T.nx[i] + (b.z - T.pz[i]) * T.nz[i] >= 0 ? 1 : -1; b.x += T.nx[i] * sd * 2.5; b.z += T.nz[i] * sd * 2.5; q = hit(b); }
      if (q || spots(b, 1, 1).some(([x, z]) => caH(x, z) < P.sea + 0.4)) continue;
      const own = spots(b, 6, 4); if (blds.concat(sheds).some(o => own.some(([x, z]) => inRect(o, x, z, 0.8)) || spots(o, 6, 4).some(([x, z]) => inRect(b, x, z, 0.8)))) continue;   // (no room: a neighbour stands there)
      if (API.STG && own.some(([x, z]) => API.vrStubH(x, z, 1e5, 999) < 9e4)) continue;   // (on a side road)
      (isShed(x0, z0) ? sheds : blds).push(b); exclPush(b.x, b.z, Math.hypot(b.L, b.W) / 2 + 2.5); k++; }
    return k;
  }
  // no ground under the bridge (def.bridges): the shared ground came up to the deck as a saw of green teeth past the parapets; the sea floor
  // under it now, as under the shared bridges over a stream (P.gul), short pieces along the bridge, a bank of 1.2 : 1 at either end
  function openBridge(P) {
    const T = API.T, HALF = 6;
    for (const [a, e] of T.def.bridges || []) { const n = Math.ceil((e - a - 2 * HALF - 4) / 10);
      for (let k = 0; k <= n; k++) { const i = T.idx(T.startS + a + HALF + 2 + (e - a - 2 * HALF - 4) * k / n);
        P.gul.push({ i, half: HALF, x: T.px[i], z: T.pz[i], tx: T.tx[i], tz: T.tz[i], nx: T.nx[i], nz: T.nz[i], y: P.sea - 2.2, bw: 2 * HALF }); } }
  }
  const pre0 = L.pre;
  L.pre = function (k) {
    if (pre0) pre0.call(this, k);
    const { P, exclPush, blds } = k; SEA = P.sea != null ? P.sea : 0;
    openBridge(P);
    P.lc = P.lc.map(c => c === 3 ? 9 : c);   // (the lots between the houses: the light grass too, not the shared mix's grey yards; nothing else reads the class)
    sheds = [];
    for (let i = blds.length - 1; i >= 0; i--) if (isShed(blds[i].x, blds[i].z)) sheds.push(blds.splice(i, 1)[0]);
    const nb = setBack(P, blds, exclPush);
    standRoom(exclPush, (x, z) => blds.some(b => inRect(b, x, z, 5)) || sheds.some(b => inRect(b, x, z, 5)));
    API.kororM = { sheds: sheds.length, back: nb, low: onLand.size };
  };
  function drawSheds(scen, CR) {
    const T = API.T;
    for (const b of sheds) {
      const g = scen.get(b.x, b.z), c = Math.cos(b.ang), s = Math.sin(b.ang), k = Math.floor(rpHash(Math.round(b.x), Math.round(b.z)) * 3), wall = S_WALL[k], roof = S_ROOF[k], door = S_DOOR[k];
      let lo = 1e9, hi = -1e9; for (const [x, z] of spots(b, 4, 2)) { const y = caGround(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      const y0 = hi + 0.12, at = (u, v) => [b.x + c * u - s * v, b.z + s * u + c * v], rise = b.W * 0.09;
      box(g, b.x, lo - 0.4, b.z, b.L + 0.3, y0 - lo + 0.4, b.W + 0.3, b.ang, S_BASE, S_BASE, true);
      box(g, b.x, y0, b.z, b.L, S_H, b.W, b.ang, wall, wall, true);
      gable(g, b.x, y0 + S_H, b.z, b.L + 0.8, b.W + 0.9, rise, b.ang, roof, wall); if (L.stavbe5) L.stavbe5.push({ x: b.x, z: b.z, L: b.L, W: b.W, ang: b.ang, y0, y1: y0 + S_H });
      if (vrDist(b.x, b.z) < 170) {   // (what the chase camera can see: the ribs of the sheet, the doors on the side towards the road, a door in the gable)
        const dv = (sd) => { const [x, z] = at(0, sd * (b.W / 2 + 4)); return vrDist(x, z); }, side = dv(1) < dv(-1) ? 1 : -1;
        const nd = Math.max(1, Math.floor(b.L / 9)), dw = 4.2, dh = 3.6;
        for (let q = 0; q < nd; q++) { const u = ((q + 0.5) / nd - 0.5) * b.L, [x, z] = at(u, side * (b.W / 2 + 0.02));
          box(g, x, y0, z, dw + 0.3, dh + 0.15, 0.12, b.ang, S_DARK, S_DARK, true);
          for (let r = 0; r < 4; r++) box(g, ...(p => [p[0], y0 + r * dh / 4, p[1]])(at(u, side * (b.W / 2 + 0.05))), dw, dh / 4 - 0.05, 0.14, b.ang, sh(door, r & 1 ? 0.95 : 1), door, true); }
        for (let u = -b.L / 2 + 0.4, q = 0; u < b.L / 2; u += 1.5, q++) if (Array.from({ length: nd }, (_, d) => ((d + 0.5) / nd - 0.5) * b.L).every(m => Math.abs(m - u) > dw / 2 + 0.3)) { const [x, z] = at(u, side * (b.W / 2 + 0.03)); box(g, x, y0, z, 0.12, S_H - 0.1, 0.08, b.ang, sh(wall, 0.9), wall, true); }
        for (const e of [-1, 1]) { const [x, z] = at(e * (b.L / 2 + 0.02), b.W * 0.22); box(g, x, y0, z, 0.1, 2.1, 1, b.ang, S_DARK, S_DARK, true);
          const [xg, zg] = at(e * (b.L / 2 + 0.02), -b.W * 0.15); box(g, xg, y0, zg, 0.12, dh, 3.6, b.ang, door, door, true); }
      }
      if (CR && CR.block) CR.block(b.x, b.z, b.L + 1, b.W + 1, b.ang);
    }
  }
  const vrDist = (x, z) => API.vrDist(x, z);

  // the grass a light green (the owner's choice, 23. 12. 2026): the shared mix's dry share is a green too, and less of the land cover's
  // yellowish tint over it
  L.grass = [0.31, 0.53, 0.19]; L.grassDry = [0.38, 0.55, 0.22]; L.grassLush = [0.25, 0.49, 0.16]; L.sat = 0.4;

  // ---- the horizon: the islands round Koror, out to 12 km (docs/proge/koror.md, »Obzorje«) ----
  // The shared far view (API.irFar: one mesh on the camera's lines of sight just inside its far plane, hazed with the real distance) drew
  // the track's 250 m grid, ~9 km round: at that cell the Rock Islands (ridges 100–300 m wide) were one or two nodes each. Here the same
  // mesh takes the Copernicus DEM's surface on 100 m cells within 5 km of the road's middle (the Rock Islands south of Koror, Malakal,
  // Ngerekebesang, the south of Babeldaob) and on 200 m cells out to 12 km (Babeldaob's hills, the islands farther south), the open sea in
  // quads of 200 and 800 m: one mesh, the same material and draw call as before, built once (tools/koror-obzorje.py writes HZ: a byte a
  // node, whole metres, the sea 0; a 0 is followed by the count of zeros). Assumed, by eye: the sea's colour (the near sea's middle blue,
  // 0.82 of the way to the haze: the near sea ends in the fog, a far one bluer than it would be a line under the islands; no bathymetry
  // is used) and the land's haze (a floor of 0.16 rising by 0.6 with the distance: the humid sea air of the tropics).
  const HZ = { x0: -12930, z0: -10900, n: 240, cell: 100, ci: 121, cj: 120, r: 50, b64: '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' };
  const HZ_SEA = [0.09, 0.44, 0.52], HZ_SEAHAZE = 0.82, HZ_HAZE = [0.16, 0.6];
  function horizon(F, colFn) {
    const T = API.T, n = HZ.n, nb = (n - 1) >> 1, cell = HZ.cell, base = API.VR.D.base, d = bytes(HZ.b64);
    // the nodes the stream holds: every one of a fine block (2 x 2 cells, its middle within HZ.r nodes of node ci, cj), else every second
    const fine = new Uint8Array(nb * nb), st = new Uint8Array(n * n), H = new Float32Array(n * n);
    for (let bj = 0; bj < nb; bj++) for (let bi = 0; bi < nb; bi++) { const dx = 2 * bi + 1 - HZ.ci, dz = 2 * bj + 1 - HZ.cj; if (dx * dx + dz * dz > HZ.r * HZ.r) continue;
      fine[bj * nb + bi] = 1; for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) st[(2 * bj + b) * n + 2 * bi + a] = 1; }
    for (let j = 0; j <= 2 * nb; j += 2) for (let i = 0; i <= 2 * nb; i += 2) st[j * n + i] = 1;
    for (let k = 0, p = 0, z = 0; k < n * n; k++) { if (!st[k]) continue; if (z) { z--; continue; } const v = d[p++]; if (v) H[k] = v; else z = d[p++] - 1; }
    // a fine block's edge beside a coarse one: its middle node onto the line between the corners (no crack)
    for (let bj = 0; bj < nb; bj++) for (let bi = 0; bi < nb; bi++) { if (!fine[bj * nb + bi]) continue; const i = 2 * bi, j = 2 * bj;
      const mid = (ok, a, m, b) => { if (ok) H[m] = (H[a] + H[b]) / 2; };
      mid(bi > 0 && !fine[bj * nb + bi - 1], j * n + i, (j + 1) * n + i, (j + 2) * n + i); mid(bi + 1 < nb && !fine[bj * nb + bi + 1], j * n + i + 2, (j + 1) * n + i + 2, (j + 2) * n + i + 2);
      mid(bj > 0 && !fine[(bj - 1) * nb + bi], j * n + i, j * n + i + 1, j * n + i + 2); mid(bj + 1 < nb && !fine[(bj + 1) * nb + bi], (j + 2) * n + i, (j + 2) * n + i + 1, (j + 2) * n + i + 2); }
    // the distance to the road (near it only: the corridor's hole and the haze round it)
    const dr = new Float32Array(n * n).fill(1e9); let bx0 = 1e9, bx1 = -1e9, bz0 = 1e9, bz1 = -1e9;
    for (let q = 0; q < T.N; q += 5) { bx0 = Math.min(bx0, T.px[q]); bx1 = Math.max(bx1, T.px[q]); bz0 = Math.min(bz0, T.pz[q]); bz1 = Math.max(bz1, T.pz[q]); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = HZ.x0 + i * cell, z = HZ.z0 + j * cell; if (!st[j * n + i] || x < bx0 - 1600 || x > bx1 + 1600 || z < bz0 - 1600 || z > bz1 + 1600) continue;
      let m = 1e18; for (let q = 0; q < T.N; q += 5) { const dx = x - T.px[q], dz = z - T.pz[q], dd = dx * dx + dz * dz; if (dd < m) m = dd; } dr[j * n + i] = Math.sqrt(m); }
    const vi = new Int32Array(n * n).fill(-1), P0 = [], C = [], I = [], rim = [];
    const vert = (i, j) => { const k = j * n + i; if (vi[k] >= 0) return vi[k]; const h = H[k]; let c = HZ_SEA;
      if (h > 0) {   // (the land: the look's own colours of it, the forest and the steep rock)
        const s = i > 0 && j > 0 && st[k - 1] && st[k + 1] && st[k - n] && st[k + n] ? 1 : 2, at = (a, b) => (a >= 0 && b >= 0 && a < n && b < n && st[b * n + a] ? H[b * n + a] : h);
        c = colFn(h, Math.hypot(at(i + s, j) - at(i - s, j), at(i, j + s) - at(i, j - s)) / (2 * s * cell), rpHash(i, j) - 0.5); }
      P0.push(HZ.x0 + i * cell, h - base, HZ.z0 + j * cell); C.push(c[0], c[1], c[2]); rim.push(Math.max(h > 0 ? 0 : HZ_SEAHAZE, sstep(1100, 650, dr[k]))); return (vi[k] = rim.length - 1); };
    const quad = (i, j, s) => { const a = vert(i, j), b = vert(i + s, j), c = vert(i, j + s), e = vert(i + s, j + s); I.push(a, c, b, b, c, e); };
    // (lo: the least distance to the road; land: any land) of the nodes i..i+s, j..j+s the stream holds
    const scan = (i, j, s) => { let lo = 1e9, land = 0; for (let b = j; b <= j + s; b++) for (let a = i; a <= i + s; a++) { const k = b * n + a; if (!st[k]) continue; if (dr[k] < lo) lo = dr[k]; if (H[k] > 0) land = 1; } return { lo, land }; };
    for (let sj = 0; sj < nb; sj += 4) for (let si = 0; si < nb; si += 4) {
      if (si + 4 <= nb && sj + 4 <= nb) { const q = scan(2 * si, 2 * sj, 8); if (!q.land && q.lo >= 1500) { quad(2 * si, 2 * sj, 8); continue; } }   // (the open sea: one quad of 800 m)
      for (let bj = sj; bj < Math.min(nb, sj + 4); bj++) for (let bi = si; bi < Math.min(nb, si + 4); bi++) { const i = 2 * bi, j = 2 * bj;
        if (!fine[bj * nb + bi]) { quad(i, j, 2); continue; }
        const q = scan(i, j, 2);
        if (q.lo >= 470 && !q.land) { quad(i, j, 2); continue; }
        for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) if (q.lo >= 470 || scan(i + a, j + b, 1).lo >= 470) quad(i + a, j + b, 1);   // (not where the corridor is)
      }
    }
    const g = new THREE.BufferGeometry(), nv = rim.length;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P0), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 3));
    g.setAttribute('aHz', new THREE.BufferAttribute(new Float32Array(nv).fill(0.5), 1)); g.setIndex(I); g.computeVertexNormals();
    F.mesh.geometry.dispose(); F.mesh.geometry = g; F.P0 = Float32Array.from(P0); F.rim = Float32Array.from(rim); F.hz = HZ_HAZE; F.th = 4; F.cx = 1e9;   // (th: moved on once the camera is 4 m on, as the other far views with more nodes: they lie 6 m and more inside the far plane)
  }
  // the far view is built after L.extra: its builder is wrapped for this one build (and unwrapped by the build, or by the next one here)
  function hookFar() {
    if (API.irFar && API.irFar.kororOf) API.irFar = API.irFar.kororOf;
    const far0 = API.irFar; if (!far0 || !API.T || !API.T.def || API.T.def.id !== 'koror') return;
    const w = function (colFn) { API.irFar = far0; const F = far0.apply(this, arguments); if (F && F.mesh && colFn && API.T.def.id === 'koror') horizon(F, colFn); return F; };
    w.kororOf = far0; API.irFar = w;
  }

  // the scrub on the small islet at 1.04-1.08 km, left (OpenStreetMap 655299343, natural=scrub; heights by 10 m cell from the 1 m canopy map of Meta /
  // WRI, tools/koror/chm.png moved by the -230, +100 m above; 1.2 m, assumed, where it has none): three to ten low crowns a cell in thickets with open grass between them (as the wood's edge has them, js/world-koror-obala.js), closed along the shore, on the ground js/world-realizem15-koror.js lays; none on its service road (655299344) or by the causeway's barrier
  const SCRUB = [-940.5, 496.1, -901.1, 533.7, -881, 552.1, -865.6, 569.4, -842.7, 605.9, -831.8, 602.1, -833.8, 591, -845.5, 576, -854.7, 556, -871.1, 527.1, -919.5, 479.7];
  const TALL = { '-935,495': 2, '-905,525': 4, '-885,545': 2, '-875,545': 2, '-865,545': 2, '-875,555': 7, '-865,555': 10, '-865,565': 6, '-855,565': 2, '-845,595': 3 };
  const inScrub = (x, z) => { let r = false; for (let i = 0, j = SCRUB.length - 2; i < SCRUB.length; j = i, i += 2) if ((SCRUB[i + 1] > z) !== (SCRUB[j + 1] > z) && x < SCRUB[i] + (SCRUB[j] - SCRUB[i]) * (z - SCRUB[i + 1]) / (SCRUB[j + 1] - SCRUB[i + 1])) r = !r; return r; };
  function scrub(scen) {
    const ax = -931.6, az = 480.2, dx = 24.6, dz = 23.7, l2 = dx * dx + dz * dz;   // (the service road)
    let k = 900;
    for (let cx = -945; cx <= -825; cx += 10) for (let cz = 475; cz <= 615; cz += 10) {
      const h = TALL[cx + ',' + cz] || 1.2, m = h > 5 ? 4 : 10;
      for (let q = 0; q < m; q++) {
        k++; const x = cx + (rpHash(k, 31) - 0.5) * 10, z = cz + (rpHash(k, 32) - 0.5) * 10; if (!inScrub(x, z)) continue;
        const g0 = API.VR.n3(x * 1.7 + 60, z * 1.7 - 20) * 0.6 + API.VR.n2(x * 1.4 - 15, z * 1.4 + 33) * 0.4, rim = !inScrub(x - 5, z) || !inScrub(x + 5, z) || !inScrub(x, z - 5) || !inScrub(x, z + 5), t0 = Math.max(sstep(0.42, 0.6, g0), rim ? 0.62 : 0); if (rpHash(k, 36) > t0 + 0.06) continue;
        const top = h * (0.8 + 0.35 * rpHash(k, 33)) * lerp(0.65, 1.45, t0 * rpHash(k, 37)), r = clamp(0.9 + top * 0.42, 1.2, 4), ry = Math.min(r * 0.7, top * 0.62);
        const t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1);
        if (Math.hypot(x - ax - dx * t, z - az - dz * t) < r + 2.8 || near([x, 0, z]) < r + 3) continue;
        const gy = L.laidGround(x, z), cy = gy + top - ry, g = scen.get(x, z); if (gy < SEA + 0.3) continue;
        crown(g, x, cy, z, r, ry, sh(FOREST[k % 4], 0.95 + 0.2 * rpHash(k, 34)), k);
        if (cy - ry * 0.6 > gy) root(g, x, gy - 0.2, z, x + 0.1, cy - ry * 0.3, z + 0.1, 0.14, sh(ROOT, 0.8));   // (a trunk under the taller ones)
      }
    }
  }

  const extra0 = L.extra;
  L.extra = function (k) {
    if (extra0) extra0.call(this, k);
    if (!gB) { gB = bytes(G.b64); cB = bytes(C.b64); }
    SEA = k.P && k.P.sea != null ? k.P.sea : 0;
    if (k.out) k.out.noSnow = true;   // (winter without snow, as js/world-chapman.js: Palau at 7.3° N by the sea, its coldest months' mean lows ~24 °C; the cars' winter grip stays the game's)
    islet(k.scen); if (L.laidGround) scrub(k.scen); stands(k.scen, k.excluded); drawSheds(k.scen, k.CR);
    hookFar();
  };
})();
