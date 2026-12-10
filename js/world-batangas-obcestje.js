/* =====================================================================================================================================
   WORLD — Batangas, Filipini: the houses and the orchard round the circuit (grafika ob progi), from OpenStreetMap and the canopy map, on
   js/world-batangas.js (the builder's hook LK.extra wrapped: what is here is laid out first, so the woods' palms, mangoes and bushes and the
   crowds keep clear of it, then js/world-batangas.js's own parts: the service roads, the buildings by the circuit, the horizon).
   Drawn: the houses 63-230 m from the track that js/world-batangas.js leaves out (136 OSM building=yes / house outlines, w306989499 ...
     w455037481, and the school's last two, 231-234 m out: 138 in tools/obcestje/batangas.data.json), as boxes on their OSM outline
     (its length, width and heading): white or pale render, a grey or rusty red roof, as js/world-batangas.js has them;
     the orchard w975562695 (OSM landuse=orchard, 5.8 ha, 102 m and
     more from the track): its trees in rows 8 m apart along its long side, each where the canopy map has a canopy over the spot
     (Meta / WRI 1 m canopy height, its 10 m means in tools/batangas/chm.png; under 2 m: an open spot, no tree), as tall as that canopy
     and 2 m more (4-13 m: the cell's mean takes in the gaps between the crowns), a broadleaf fruit tree (js/world-batangas.js' mango).
     Assumed (OSM has no height, levels, trees= or species here): the house heights by their size as tools/batangas/build.py has them
     (3.2 m, 5.5 m over 100 m², 7.5 m over 500 m², 9 m over 2000 m²); the orchard's trees mangoes, its rows 8 m apart.
   Kept open (docs/realizem.md: only from sources): the orchard's edge (3 m) and the spots round its six houses; the woods' own trees
     stay out of the orchard (its rows, its open spots).
   Not drawn: the farmyards (OSM landuse=farmyard, 224 m and more out; their buildings 409 m and more, where none of the village's are
     drawn, and the five farther ones past the land cover's 600 m); the resort's gate (a barrier=gate node, no kind or height); the
     buildings by the circuit (js/world-batangas.js' own; the resort's two: one there, one here). The school (OSM amenity=school
     w768049118, 170 m out): its six buildings, four of them 177-224 m out among the houses, two here.
   Data: OpenStreetMap (© OpenStreetMap contributors, ODbL), the main API, 2026-11-23 (checked 2026-12-06: the same); the canopy height
   map (Meta / WRI, CC BY 4.0, as tools/batangas/batangas.json has it); metres, origin = the start line, x east,
   z south (tools/batangas/batangas.json's lat0/lon0).
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, LK = A.rbLook && A.rbLook.batangas;
  if (!LK || typeof LK.extra !== 'function') return;

  const HOUSES = [   // x, z, length, width, heading (deg), ...
    -302.8,300.2,11.6,9.9,98,166.9,-469.2,7.1,6.4,144,187.6,-498.8,8.2,7.7,138,301.9,-156.9,7.7,6.4,147,305,-170.3,6.1,4,60,295,-190.3,6.3,5.1,149,310.1,-193.2,14.1,5.8,143,322.2,-203.4,10.2,5.8,152,328,-193,13,9.1,153,375.2,-214,48,26.6,145,
    349.6,-206.2,5.4,3.6,147,342.5,-201.3,8.3,6,144,394.9,-198.3,7.4,5.3,146,398,-218.4,15.4,8.9,51,408.2,-145.3,30.9,10.6,57,434.3,-178.7,17.2,11.6,146,428.5,-132.5,27.2,9.7,149,455.4,-125.5,24.4,10.2,148,-581.9,71.3,16.6,5.6,12,-585.1,102.8,9.3,8.2,93,
    -584.3,93.8,7.8,5.1,5,-602.1,89.6,5,4.2,98,-601.9,108.1,11.9,8.5,101,-614.3,99.5,13,11.6,102,-624.9,85.2,8.5,5.5,5,-631.3,77.7,8.6,8.6,59,-637.3,99.3,30.4,21.2,15,-641.3,13.5,5.4,3.7,32,-636.3,3.6,3.4,2.9,90,-636.5,-5.1,13.3,11,90,
    -666,-16,4.2,3.2,94,-655,-13,19,10.9,2,-651.3,-42.7,11.2,9.2,88,-661.3,-63.8,3.6,3.5,3,-586.6,-65.8,13.5,8.4,90,-604.2,-64.4,11.8,7.5,1,-611.2,-89.3,10.7,9.3,88,-616.7,-98.1,4.6,4.1,175,-601.8,-89,7.1,6.5,89,-593.4,138.2,8.3,6.7,19,
    -606.7,140.9,16.7,11.2,107,-586.9,180.8,12.8,8.4,109,-551.2,102.4,44.3,24.6,105,-566.7,96.2,11.2,7.6,107,-128.8,165.5,12.8,9.7,60,-191.7,171.9,5.6,5.4,66,-183.2,167,4.8,4.1,151,-181.8,183.6,7.9,7.6,148,-224.3,190.9,10.9,8.3,157,-230.9,199.7,10.5,5.9,70,
    -253.8,201.7,9,8.7,160,-396.3,201.3,17.7,14.6,90,-453.2,135.1,6.6,4.2,38,-473.4,151.4,22.3,16.1,112,-463.5,139.4,13.8,6.6,22,-473.6,136.3,3.5,3,24,-477.7,129.8,12.9,8.8,117,-472.2,120.2,10.2,5.2,16,-294.5,312.6,3.1,3,28,-306.7,319.4,8.5,3.9,12,
    -395.6,278.6,3.6,3.4,178,-394.8,263.4,20.1,8.4,94,-373,293.7,17.6,10.2,102,-364.5,324.4,17.6,16.4,6,-381.1,341.7,10.4,5.2,81,-495.2,303.6,17.1,15,75,-114.1,155.3,12.1,9.2,58,-121.1,160.5,13.1,6.5,61,-105.2,147.9,14.9,11.3,59,-98.8,135.6,10.9,10.6,56,
    -87.7,146.1,4.3,3.8,149,-115,134.2,7.5,6.9,54,-142.8,144.8,7.7,6.3,149,-145.8,139.9,6,3.7,147,205.7,71.7,9,7.4,151,204.2,59.6,7.7,6.7,150,213.6,51.1,4.5,3.8,150,194.2,43.2,4.5,3.8,156,180.3,21.3,8.6,6.8,154,179.1,14.2,4.8,3.4,64,
    172.6,6.5,10.6,8.7,67,172.3,-2.4,5.8,3.2,153,163.5,62.4,15.6,12.6,63,153,47,10.6,8.9,153,173.1,48.9,8.3,8.2,62,162.4,49.9,5.8,5.5,149,147.5,27.5,15.1,13.6,62,171.2,29.7,7.2,4.5,61,161.3,17.1,14.4,11.5,63,147.3,15.3,4.9,4.6,153,
    103.5,183.6,12.8,5.9,152,109,102.9,3.9,3.2,51,98.9,109.9,3.8,3,149,69.5,93,10.3,9.7,152,96,87.6,13.4,8.3,155,94.2,96.1,7.3,4.6,64,76.7,89.6,4,3.7,62,87.9,105.3,5.6,4,65,75.5,121.3,8.5,6.9,62,61.7,105.5,7.5,7.1,151,
    56.1,85.7,8.8,7.8,61,4.3,144.2,5.5,5.3,155,-13.3,118.6,3.5,3,61,-34.4,130.2,15.2,5.5,146,-24.1,138.3,8.7,7.6,61,-31.8,140.6,4,3.5,147,-62.8,223.3,10.5,5.5,63,-69.9,211.5,7.5,5.1,153,-80.2,184.3,12.7,12,147,-201.5,216.3,9.9,3.6,178,
    -548.1,168.3,4.9,3.6,104,-537.9,165.1,16,12.3,104,-532,153.4,7.6,5.8,105,-546.3,149.9,13.2,9.3,16,-549.3,160.4,12.6,8.2,16,-560,157.1,7.6,6.2,2,-569.2,157.2,8.8,6.3,90,-567.7,168.2,14.1,8.6,16,-516.3,164.2,11.6,11.3,20,-519.7,181.9,15.8,12.3,11,
    -495.7,195.2,15.9,12.5,106,-524.2,200.5,4.2,3.1,101,-543.3,189.2,13.5,9.5,6,-539.7,197.7,7.5,4.7,6,-547.7,197.2,3.6,3.3,9,-565.1,184,16.4,14.4,103,-577,189.4,6,3.4,6,-566,198.1,9.9,5,2,-503.8,237.6,7.8,7.2,10,199.5,146.5,4.7,3.6,158,
    193.4,122.7,10.4,9.8,67,218.1,103.3,9.1,6.7,156,207,104.6,3.7,3.1,156,199.5,107.7,3.4,2.8,155,200.2,99.6,12,9.9,156,191.6,82.2,15.7,12.8,63,
    460.7,-159.8,13.5,12.5,60,455.7,-178.2,20.9,10.4,58   // (the school's two buildings 231-234 m out, w454242473 and w454242474)
  ];
  // the orchard w975562695: the rows along its long side from its corner (ax, az), 8 m apart; each row [row, first spot, the canopy
  // over each spot 8 m apart (m, '0' an open spot, 'a' 10 m ...)]
  const OR = { ax: -25.8, az: 123.8, ux: 0.36809, uz: 0.92979, S: 8 }, ROWS = [
    [1,3,'30533374402440060000000000000000000000'],
    [2,3,'20576062000422763300004200000000000004'],
    [3,1,'66244a644200046a786003233400000000000057'],
    [4,2,'77856630005449aaa6000224400000000000057'],
    [5,2,'6445303204579aaaaa72553444000000000045'],
    [6,2,'a800400004779aaaa972003322000000000048'],
    [7,2,'3858820000399baaa970030002000000000005'],
    [8,2,'aa004400023abbaa9948634000000000000044'],
    [9,2,'20000000006aaaaa9999655000000000000023'],
    [10,3,'00030090aaaabbba9a9760000000000000027'],
    [11,3,'0000046aaabaaaa99a99660000000000000045'],
    [12,3,'220000688aa98aa88884440000000000000224'],
    [13,3,'88034337988386685774000027000000000200'],
    [14,3,'688842669733260003440000076600000372420'],
    [15,3,'55250006653228333340000006a556500277720'],
    [16,3,'52262300266898952230335088aa99557250220'],
    [17,3,'6999936626aa994500205757acc8699672200002'],
    [18,3,'49bc9aa99aabba40002667522d8865065300006'],
    [19,3,'bbbcccb9ccabbb7000278899cca000020000000'],
    [20,3,'8ab85bbbcccbb88003376559aaa30020000052'],
    [21,3,'07666baac955b70004567588aa66300000007'],
    [22,3,'4706998a6629330000544565a93030000032'],
    [23,3,'40064005202']
  ];
  const WALL = [[0.94, 0.93, 0.9], [0.9, 0.88, 0.82]], ROOF = [[0.5, 0.52, 0.54], [0.56, 0.3, 0.22]];
  const hash = (i, j) => { let h = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  const base = LK.extra;
  LK.extra = function (o) { const mine = lay(o); const st = base(o) || {}; st.roadside = mine; return st; };

  function lay(o) {
    const { root, scen, exclPush, CR } = o, { box, nrGround, IChunks } = A;
    const st = { houses: 0, trees: 0, open: 0, meshes: 0 };
    const later = [], keep = (x, z, r) => later.push(x, z, r);

    // the houses: a box on the outline, its foot at the lowest corner
    for (let k = 0; k < HOUSES.length; k += 5) {
      const x = HOUSES[k], z = HOUSES[k + 1], L = HOUSES[k + 2], W = HOUSES[k + 3], rot = HOUSES[k + 4] * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot), ar = L * W;
      const h = ar > 2000 ? 9 : ar > 500 ? 7.5 : ar > 100 ? 5.5 : 3.2;
      let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2));
      const r = hash(Math.round(x), Math.round(z)), r2 = hash(Math.round(z), Math.round(x));
      box(scen.get(x, z), x, y - 0.4, z, L, h + 0.4, W, rot, WALL[r < 0.5 ? 0 : 1], ROOF[r2 < 0.5 ? 0 : 1], true);
      keep(x, z, Math.hypot(L, W) / 2 + 2); CR.avoid(x, z, Math.hypot(L, W) / 2 + 1); st.houses++;
    }

    // the orchard: its rows; a tree where the canopy map has one, the spot kept clear of the woods either way
    const wd = LK.woods, geo = wd && wd.geo ? wd.geo(wd.n + 1) : null;   // (the woods' broadleaf tree, its plainer far shape: 102 m and more out)
    if (geo && IChunks) {
      const ic = new IChunks(geo, new THREE.MeshLambertMaterial({ vertexColors: true }), 192), vx = -OR.uz, vz = OR.ux;
      for (const [b, a0, hs] of ROWS) for (let q = 0; q < hs.length; q++) {
        const a = a0 + q, x = OR.ax + OR.ux * a * OR.S + vx * b * OR.S, z = OR.az + OR.uz * a * OR.S + vz * b * OR.S, cn = parseInt(hs[q], 17);
        keep(x, z, OR.S * 0.71);
        if (!cn) { st.open++; continue; }
        const r = hash(a * 7 + 3, b * 13 + 5), r2 = hash(b * 11 + 1, a * 5 + 9), hgt = Math.max(4, Math.min(13, cn + 2)) * (0.94 + 0.12 * r);
        const cv = 0.88 + 0.24 * r2, jx = (r - 0.5) * 0.8, jz = (r2 - 0.5) * 0.8;
        ic.add(x + jx, nrGround(x + jx, z + jz) - 0.1, z + jz, r * 6.283, hgt * (1.0 + 0.2 * r2), hgt, [cv * (0.96 + 0.08 * r), cv, cv * (0.96 + 0.08 * r2)]);
        st.trees++;
      }
      const n0 = root.children.length; ic.addTo(root, false); st.meshes = root.children.length - n0;
      for (let k = n0; k < root.children.length; k++) root.children[k].name = 'roadside-orchard';
    }

    for (let k = 0; k < later.length; k += 3) exclPush(later[k], later[k + 1], later[k + 2]);
    return st;
  }
})();

/* =====================================================================================================================================
   WORLD — Batangas, Filipini: dan dirke (race day) on js/world-batangas.js, in this file after the houses and the orchard (the hooks'
   order as a file of its own loaded right after this one would have it; docs/proge/batangas-dan-dirke.md). Its hook LK.extra wrapped once
   more: the world's own parts first, the houses and orchard above and js/world-batangas.js' roads and buildings, then this; the crowds and the
   woods keep clear of all of it). The builder's own race-day parts stay as they are (the marshal posts, the TV towers, the recovery
   trucks, the stalls, the toilets, the photographers, the grandstands); this adds what a club race day at a permanent circuit in the
   Philippines has beside them (docs/proge/batangas-dan-dirke.md: public descriptions only, no pictures of this circuit's race days):
     A  marshals in orange overalls at every post (two each), a fire extinguisher, a sun umbrella; cones and water-filled barriers,
        orange and white, at the pit lane's entry and exit.
     B  A + the paddock behind the pit building: one-colour pop-up canopies, white plastic chairs, tyre stacks, small generators, light
        team vans and pick-ups; a white medical canopy by the pits; the motorcycles and tricycles parked behind the grandstands
        (Rosario, Lipa); plain feather flags (no lettering) at the paddock.
     C  B + more motorcycles and tricycles, vendors' carts under umbrellas behind the grandstands, a standby ambulance and a fire truck
        by the pit exit, blue water drums at the marshal posts.
   No lettering, emblems, names, brands. No new spectators (the vendors and the crews are staff). Everything is static scenery in the
   builder's chunks (no new material, no new draw call), beyond the barrier line, out of the cars' reach: nothing here collides.
   Switch: dd-batangas decided 9. 12. (#1627): C, on (ON = true, CHOICE = 'C'); ?dan=A|B shows a lighter option, ?dan=0 none
     (the shots in docs/slike/batangas-dan-dirke/; C-1.webp from the chase camera with C on).
   Own random stream: the builder's is not drawn from.
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, LK = A.rbLook && A.rbLook.batangas;
  if (!LK || typeof LK.extra !== 'function') return;

  const ON = true, CHOICE = 'C';    // dd-batangas: C decided 9. 12. (#1627); ?dan=A|B|0 still overrides
  const OPT = (() => { let q = null; try { q = new URLSearchParams(location.search).get('dan'); } catch (e) { q = null; }
    if (q && /^[abc]$/i.test(q)) return q.toUpperCase(); if (q === '0') return null; return ON ? CHOICE : null; })();
  if (!OPT) return;
  const LV = OPT === 'A' ? 1 : OPT === 'B' ? 2 : 3;

  const { TAU, box, cone, cyl, crAt, crowdPut, nrGround, nrNear, nrSlope, parkedCar, rng } = A;
  const orig = LK.extra;
  LK.extra = function (o) {
    const st = orig(o) || {};
    try { st.dan = dan(o); } catch (e) { console.error('batangas dan:', e); }
    return st;
  };

  function dan(o) {
    const { scen, exclPush, excluded, CR } = o, T = A.T, def = T.def, L = T.len, PI = Math.PI, R = rng(5113);
    const PD = def.pit, PSD = PD ? (PD[0] < 0 ? -1 : 1) : 0;
    const sAt = (d) => (((T.startS + d) % L) + L) % L;
    const WHITE = [0.93, 0.93, 0.9], ORANGE = [0.96, 0.44, 0.08], POLE = [0.52, 0.53, 0.55], DARK = [0.2, 0.21, 0.23], TYRE = [0.16, 0.16, 0.17];
    const RED = [0.82, 0.1, 0.08], HIO = [1, 0.5, 0.08], DRUM = [0.16, 0.4, 0.78], CHAIR = [0.95, 0.95, 0.93];
    const TENTS = [[0.92, 0.92, 0.9], [0.18, 0.4, 0.76], [0.8, 0.18, 0.14], [0.95, 0.76, 0.16], [0.2, 0.56, 0.36]];
    const CARS = [[0.93, 0.93, 0.91], [0.76, 0.78, 0.8], [0.84, 0.82, 0.74], [0.64, 0.74, 0.86], [0.88, 0.86, 0.82]];   // light paint only
    const MOTO = [[0.8, 0.16, 0.14], [0.2, 0.36, 0.72], [0.86, 0.86, 0.84], [0.62, 0.64, 0.66], [0.92, 0.7, 0.14], [0.24, 0.5, 0.34]];
    const TRIKE = [[0.2, 0.42, 0.74], [0.78, 0.2, 0.18], [0.92, 0.78, 0.2], [0.3, 0.6, 0.42], [0.9, 0.9, 0.88]];
    const UMB = [[0.9, 0.2, 0.16], [0.16, 0.4, 0.78], [0.95, 0.78, 0.16], [0.94, 0.94, 0.92], [0.24, 0.6, 0.36]];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const gy = nrGround, dd = (x, z) => nrNear(x, z).dd, G = (x, z) => scen.get(x, z);
    const n = { people: 0, things: 0 };

    // a point 'ex' beyond the barrier line on 'side' at distance d from the start line along the road
    const pt = (d, side, ex) => { const q = crAt(sAt(d)), off = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * off, z = q.pz + q.nz * off;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side }; };
    const at = (p, u, v) => { const x = p.x + p.tx * u + p.ox * v, z = p.z + p.tz * u + p.oz * v; return { x, z, y: gy(x, z), rot: p.rot, tx: p.tx, tz: p.tz, ox: p.ox, oz: p.oz }; };
    const mine = [];
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), e = gy(x, z - r); return Math.max(a, b, c, e) - Math.min(a, b, c, e); };
    const free = (p, r, mdd) => dd(p.x, p.z) >= (mdd == null ? 1 : mdd) && !excluded(p.x, p.z) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) < 0.6 && nrSlope(p.x, p.z) < 0.3;
    const claim = (p, r, push) => { mine.push([p.x, p.z, r]); if (push) exclPush(p.x, p.z, r); CR.avoid(p.x, p.z, r); n.things++; return p; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const man = (x, z, fx, fz, col, pose) => { if (dd(x, z) < 0.5) return; if (crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: pose || 0 }, 1)) n.people++; };

    /* ---- the pieces ---- */
    const extinguisher = (p) => { const g = G(p.x, p.z); cyl(g, p.x, p.y - 0.02, p.z, 0.09, 0.55, 6, RED, DARK, 0.09); };
    const umbrella = (p, col) => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.05, p.z, 0.05, 2.2, 0.05, 0, POLE, null, true); cone(g, p.x, p.y + 1.95, p.z, 1.3, 0.42, 8, col, lite(col, 1.12), 0); };
    const drum = (p) => { const g = G(p.x, p.z); cyl(g, p.x, p.y - 0.03, p.z, 0.29, 0.9, 7, DRUM, lite(DRUM, 1.1), 0.29); };
    const trafficCone = (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); };
    const water = (p, k) => { const g = G(p.x, p.z), c = k % 2 ? WHITE : ORANGE; box(g, p.x, lowY(p, 1) - 0.03, p.z, 1.96, 0.55, 0.5, p.rot, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.96, 0.3, 0.3, p.rot, c, lite(c, 1.05), true); };
    const canopy = (p, col, rot) => {   // a 3 m x 3 m pop-up canopy in one colour on four legs
      const g = G(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.8, 4, col, lite(col, 1.1), rot + PI / 4);
    };
    const chair = (x, z, rot) => { const g = G(x, z), y = gy(x, z), c = Math.cos(rot), s = Math.sin(rot);   // a white plastic chair
      box(g, x, y + 0.4, z, 0.44, 0.05, 0.44, rot, CHAIR, null, true); box(g, x - c * 0.2, y + 0.42, z - s * 0.2, 0.05, 0.45, 0.44, rot, CHAIR, null, true);
      for (const u of [-0.18, 0.18]) box(g, x + u * c, y, z + u * s, 0.04, 0.4, 0.4, rot, CHAIR, null, true); };   // (the legs as two side frames)
    const tyres = (x, z, h) => { const g = G(x, z); cyl(g, x, gy(x, z) - 0.02, z, 0.33, 0.24 * h, 8, TYRE, [0.3, 0.3, 0.31], 0.33); };
    const generator = (x, z, rot) => { const g = G(x, z); box(g, x, gy(x, z) - 0.02, z, 0.7, 0.5, 0.5, rot, [0.86, 0.66, 0.12], DARK, true); };
    const feather = (p, col) => { const g = G(p.x, p.z), y = p.y - 0.05, P = (u, h) => [p.x + p.tx * u, y + h, p.z + p.tz * u];
      box(g, p.x, y, p.z, 0.045, 4.2, 0.045, p.rot, POLE, null, true);
      for (const nn of [1, -1]) { const m = [p.x + p.ox * nn, y + 2.5, p.z + p.oz * nn], cc = nn > 0 ? col : lite(col, 0.86);
        g.quadO(P(0.03, 0.95), P(0.5, 1.05), P(0.74, 3.2), P(0.03, 3.2), cc, m); g.quadO(P(0.03, 3.2), P(0.74, 3.2), P(0.5, 3.95), P(0.03, 4.18), cc, m); } };
    const moto = (x, z, rot, col) => { const g = G(x, z), y = gy(x, z), c = Math.cos(rot), s = Math.sin(rot);   // a small motorcycle on its stand
      for (const u of [-0.62, 0.62]) box(g, x + c * u, y, z + s * u, 0.56, 0.56, 0.08, rot, DARK, null, true);   // (the wheels as boxes: cheap)
      box(g, x, y + 0.3, z, 1.25, 0.3, 0.26, rot, col, lite(col, 1.1), true); box(g, x - c * 0.22, y + 0.6, z - s * 0.22, 0.6, 0.12, 0.28, rot, DARK, null, true);
      box(g, x + c * 0.58, y + 0.55, z + s * 0.58, 0.08, 0.5, 0.6, rot, POLE, null, true); };
    const trike = (x, z, rot, col) => {   // a tricycle: the motorcycle with its roofed sidecar on the right
      const c = Math.cos(rot), s = Math.sin(rot), g = G(x, z), y = gy(x, z); moto(x, z, rot, DARK);
      const sx = x - s * 0.95, sz = z + c * 0.95; box(g, sx + c * 0.2, y, sz + s * 0.2, 0.56, 0.56, 0.08, rot, DARK, null, true);
      box(g, sx, y + 0.3, sz, 1.7, 0.85, 1.05, rot, col, lite(col, 1.1), true); box(g, (x + sx) / 2, y + 1.6, (z + sz) / 2, 2.0, 0.08, 1.9, rot, lite(col, 1.15), null, true);
      for (const [u, v] of [[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]]) box(g, (x + sx) / 2 + c * u - s * v, y + 0.6, (z + sz) / 2 + s * u + c * v, 0.05, 1.0, 0.05, rot, POLE, null, true); };
    const cart = (p, col) => { const g = G(p.x, p.z), y = lowY(p, 1) - 0.02;   // a vendor's cart under an umbrella
      box(g, p.x, y + 0.3, p.z, 1.5, 0.65, 0.8, p.rot, [0.82, 0.8, 0.74], [0.9, 0.9, 0.88], true); for (const u of [-0.5, 0.5]) cyl(g, p.x + p.tx * u, y, p.z + p.tz * u, 0.05, 0.6, 6, DARK, DARK, 0.3);
      umbrella(at(p, 0.9, 0.3), col); };
    const van = (p, rot, col, kind) => parkedCar(G(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, rot, col, kind);
    const ambulance = (p, rot) => { const y = lowY(p, 1.4) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.94, 0.94, 0.93], 4);
      box(g, p.x, y + 0.78, p.z, 4.5, 0.16, 1.93, rot, RED, null, true); box(g, p.x, y + 1.84, p.z, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], [0.85, 0.15, 0.12], true); };
    const fireTruck = (p, rot) => { const g = G(p.x, p.z), y = lowY(p, 3) + 0.02, c = Math.cos(rot), s = Math.sin(rot), A2 = (u) => [p.x + c * u, p.z + s * u];
      for (const u of [-2.4, -1.2, 2.3]) { const [x, z] = A2(u); box(g, x, y, z, 0.95, 0.95, 2.36, rot, DARK, null, true); }
      { const [x, z] = A2(-0.7); box(g, x, y + 0.6, z, 5.0, 2.3, 2.4, rot, RED, lite(RED, 1.1), true); box(g, x, y + 1.2, z, 5.03, 0.14, 2.43, rot, WHITE, null, true); box(g, x, y + 2.9, z, 4.6, 0.12, 0.5, rot, POLE, null, true); }
      { const [x, z] = A2(2.75); box(g, x, y + 0.6, z, 1.9, 2.1, 2.4, rot, RED, WHITE, true); box(g, x + c * 0.4, y + 1.7, z + s * 0.4, 1.15, 0.7, 2.42, rot, [0.24, 0.3, 0.36], null, true); box(g, x, y + 2.7, z, 0.25, 0.14, 1.4, rot, WHITE, RED, true); } };

    /* ---- A: the marshal posts (js/world-rbring.js' formula), the pit lane's entry and exit ---- */
    const roomSide = (s) => { let l = 0, r = 0; for (let k = -30; k <= 30; k += 6) { const i = T.idx(s + k); l += T.bl[i]; r += T.br[i]; } return r > l ? 1 : -1; };
    for (let d = 200, k = 0; d < L - 480; d += 360, k++) {
      const s = sAt(d), side = k % 2 ? roomSide(s) : -roomSide(s);
      if (side === PSD && PD && T.pitAt(s)) continue;
      const h = pt(d, side, 2.4);
      for (const [u, v] of [[4.2, -0.4], [5.1, 0.9]]) { const m = at(h, u, v); if (!taken(m.x, m.z, 0.4)) { man(m.x, m.z, -h.ox + h.tx * 0.3, -h.oz + h.tz * 0.3, HIO, 0); mine.push([m.x, m.z, 0.4]); } }
      { const e = at(h, 3.0, -1.0); if (dd(e.x, e.z) > 0.4) extinguisher(e); }
      { const u = at(h, -4.6, 1.2); if (dd(u.x, u.z) > 0.8 && !taken(u.x, u.z, 1.2)) { umbrella(u, ORANGE); claim(u, 1.2); man(u.x + u.tx * 0.4, u.z + u.tz * 0.4, -u.ox, -u.oz, HIO, 0); } }
      if (LV >= 3) for (const [u, v] of [[-3.0, 2.6], [-3.6, 2.9]]) { const q = at(h, u, v); if (dd(q.x, q.z) > 0.8) drum(q); }
    }
    if (PD) for (const [d0, d1] of [[PD[1] - 24, PD[1] + 4], [PD[2] - 4, PD[2] + 24]]) {   // the pit lane's entry and exit: water barriers, cones beside them
      let k = 0; for (let d = d0; d <= d1; d += 2.05) { const p = pt(d, PSD, 1.0); if (dd(p.x, p.z) < 0.6 || excluded(p.x, p.z)) continue; water(p, k++); mine.push([p.x, p.z, 1]); }
      for (let d = d0; d <= d1; d += 5) { const p = pt(d, PSD, 2.4); if (dd(p.x, p.z) > 1.5 && !excluded(p.x, p.z)) trafficCone(p); }
    }
    if (LV < 2) return n;

    /* ---- B: the paddock behind the pit building, the medical canopy, the parked motorcycles and tricycles ---- */
    const pb = LK.pitBox || [-175, 30, 1], ps = pb[2];
    let nC = 0;
    for (let d = pb[0] + 8; d < pb[1] - 4 && nC < 12; d += 14) for (const ex of [40, 46, 52, 34, 58]) {
      const p = pt(d + (R() - 0.5) * 4, ps, ex); if (!free(p, 3.2, 20)) continue;
      const rot = p.rot + (R() < 0.5 ? 0 : PI / 2), col = pick(TENTS); canopy(p, col, rot); claim(p, 3.4, true); nC++;
      for (let j = 0; j < 2; j++) { const a = R() * TAU, x = p.x + Math.cos(a) * (0.7 + R() * 0.7), z = p.z + Math.sin(a) * (0.7 + R() * 0.7); chair(x, z, R() * TAU); }
      { const t = at(p, -2.4, 1.2); for (let j = 0; j < 2; j++) tyres(t.x + p.tx * j * 0.7, t.z + p.tz * j * 0.7, 3 + (j % 2)); }
      if (R() < 0.5) { const q = at(p, 2.3, -1.6); generator(q.x, q.z, p.rot); }
      { const q = at(p, (R() - 0.5) * 1.6, (R() - 0.5) * 1.6); man(q.x, q.z, -p.ox, -p.oz, pick(TENTS.slice(1)), R() < 0.4 ? 6 : 0); }
      const v = at(p, 0, 6.2); if (free(v, 2.6, 20)) { van(v, p.rot, pick(CARS), R() < 0.5 ? 4 : 5); claim(v, 2.7, true); }
      break;
    }
    for (let d = pb[0] - 10; d < pb[1] && LV >= 2; d += 50) { const p = pt(d, ps, 30); if (free(p, 0.6, 20)) { feather(p, pick(TENTS.slice(1))); claim(p, 0.6); } }
    { // the medical canopy: white, by the pit building's end towards the exit
      for (let d = pb[1] + 6; d < pb[1] + 60; d += 4) { const p = pt(d, ps, 24); if (!free(p, 3.4, 15)) continue; canopy(p, [0.95, 0.95, 0.94], p.rot); claim(p, 3.4, true);
        for (const u of [-0.8, 0.8]) { const q = at(p, u, 0.6); man(q.x, q.z, -p.ox, -p.oz, [0.95, 0.95, 0.95], 0); }
        if (LV >= 3) { const a = at(p, 0, 6.5); if (free(a, 2.6, 12)) { ambulance(a, p.rot); claim(a, 2.7, true); } const f = at(p, 11, 7); if (free(f, 3.6, 12)) { fireTruck(f, p.rot); claim(f, 3.8, true); man(f.x - f.ox * 2.6, f.z - f.oz * 2.6, -f.ox, -f.oz, [0.85, 0.75, 0.2], 0); } }
        break; }
    }
    // the motorcycles and tricycles behind the grandstands: rows of them across the road's direction, by Rosario and Lipa
    let nP = 0; const capP = LV >= 3 ? 65 : 45;   // (the vertex budget: tests/golden/perf.json)
    const park = (d0, d1, side, rows) => { let m = 0;
      for (let d = d0; d < d1; d += 1.5) for (let r = 0; r < rows; r++) { if (nP >= capP) return m; const p = pt(d, side, 22 + r * 3.2); if (!free(p, 0.7, 16) || R() < 0.25) continue; nP++;
        const rot = Math.atan2(p.oz, p.ox) + (R() - 0.5) * 0.25; if (R() < 0.22) { if (free(at(p, 0, 0), 1.4, 16)) { trike(p.x, p.z, rot, pick(TRIKE)); claim(p, 1.3); d += 1.5; } } else { moto(p.x, p.z, rot, pick(MOTO)); claim(p, 0.6); } m++; }
      return m; };
    const SD = def.stands || [];
    const stand = (name) => SD.find((q) => q[q.length - 1] === name);
    for (const [name, rows] of [['ROSARIO', 2], ['LIPA', LV >= 3 ? 2 : 1]]) { const q = stand(name); if (q) park(q[0] - 10, q[1] + 10, q[2], rows); }
    if (LV < 3) return n;

    /* ---- C: the vendors' carts behind the grandstands, more parking ---- */
    for (const q of SD) { let c = 0; for (let d = q[0]; d < q[1] && c < 2; d += 9) { const p = pt(d + R() * 3, q[2], 16 + R() * 4); if (!free(p, 1.6, 12)) continue; cart(p, pick(UMB)); claim(p, 1.6); c++;
      const v = at(p, 0, 1.1); man(v.x, v.z, -p.ox, -p.oz, pick(UMB), 0); } }
    { const q = stand('IBAAN'); if (q) park(q[0] - 10, q[1] + 10, q[2], 1); }
    { const q = stand('PADRE GARCIA'); if (q) park(q[0] - 10, q[1] + 10, q[2], 1); }
    return n;
  }
})();
