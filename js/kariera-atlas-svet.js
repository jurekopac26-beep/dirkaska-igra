/* Career Atlas, the map's world (docs/kariera-atlas.md, PR #1554; O-27-4): a made-up land (no real place) seen from above. The mountains at
   the back (three mountain roads, a hut on each top), a lake, a river to the sea, a highway along the front, the places as small blocks.
   No words in the world: the names are the menu's capsules (js/kariera-dolina.js). window.AtlasSvet = { build(T3, scene), PLACES, at(id) };
   a few draw calls (ground, water, roads, blocks, roofs, trees) and under ~45 thousand vertices. x across, z towards the camera, y up */
(function () {
  'use strict';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
  const step = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  function hash(i, j) { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function vnoise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { let s = 0, a = .5, f = 1; for (let k = 0; k < 4; k++) { s += a * vnoise(x * f, y * f); f *= 2.03; a *= .5; } return s / .9375; }
  function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = t + Math.imul(t ^ (t >>> 7), 61 | t) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  const X0 = -130, X1 = 130, Z0 = -95, Z1 = 85, NX = 130, NZ = 90;
  const SEA = (x, z) => (x - 70) * .55 + (z - 30) * .7;   // (> 0: the sea, bottom right)
  const LAKE = { x: -52, z: -8, r: 11 };
  const RIVER = [[18, -70], [14, -40], [8, -18], [12, 5], [4, 22], [14, 40], [30, 58], [52, 66], [70, 70]];
  // the places (the plan's picture: 18 capsules); k: the kind of block, the capsule's icon in js/kariera-dolina.js
  const PLACES = [
    { id: 'rally', x: -44, z: -66, k: 'koca' }, { id: 'openroads', x: 34, z: -62, k: 'koca' }, { id: 'snow', x: 82, z: -64, k: 'koca' },
    { id: 'trophies', x: -36, z: -34, k: 'hisa' }, { id: 'atlascup', x: -8, z: -26, k: 'stadion' }, { id: 'elite', x: -76, z: -6, k: 'stolp' },
    { id: 'guestcars', x: -24, z: -2, k: 'hala' }, { id: 'train', x: -16, z: 16, k: 'postaja' }, { id: 'circuit', x: 48, z: 6, k: 'tribuna' },
    { id: 'raceweek', x: 72, z: 20, k: 'hala' }, { id: 'national', x: 34, z: 26, k: 'arena' }, { id: 'street', x: 52, z: 40, k: 'mesto' },
    { id: 'airfield', x: 92, z: 46, k: 'stolp' }, { id: 'school', x: -84, z: 22, k: 'sola' }, { id: 'garage', x: -58, z: 36, k: 'hisa' },
    { id: 'police', x: -2, z: 40, k: 'hala' }, { id: 'club', x: 16, z: 52, k: 'hisa' }, { id: 'dealer', x: -30, z: 62, k: 'hala' }, { id: 'truck', x: -92, z: 58, k: 'skladisce' },
  ];
  const at = (id) => PLACES.find(p => p.id === id) || null;
  // the roads (centre lines; w: the half width). The highway, the roads to the places, the three mountain roads in bends, the circuit
  const zig = (x, z0, z1, n, a, ph) => { const p = []; for (let i = 0; i <= n; i++) p.push([x + (i % 2 ? a : -a) * (ph || 1), lerp(z0, z1, i / n)]); return p; };
  const ROADS = [
    { w: 2.2, c: 'hw', p: [[-130, 50], [-92, 50], [-50, 48], [-10, 50], [20, 56], [50, 52], [80, 54], [130, 50]] },
    { w: 1.4, p: [[-58, 48], [-58, 36]] }, { w: 1.4, p: [[-92, 50], [-92, 58]] }, { w: 1.4, p: [[-30, 49], [-30, 62]] }, { w: 1.4, p: [[16, 54], [16, 46], [-2, 40]] },
    { w: 1.4, p: [[-84, 49], [-84, 22], [-76, 10], [-76, -6]] }, { w: 1.4, p: [[-8, 50], [-16, 16], [-24, -2], [-8, -20]] },
    { w: 1.4, p: [[52, 52], [52, 40], [40, 28]] }, { w: 1.4, p: [[86, 54], [92, 46]] },
    { w: 1.4, p: [[-120, 4], [-84, 6], [-50, 6], [-24, 2], [10, 4], [44, -10], [70, 20], [120, 22]] },
    { w: 1.2, c: 'gramoz', p: [[-44, 4]].concat(zig(-44, -8, -64, 7, 9)) },
    { w: 1.2, p: [[30, -8]].concat(zig(34, -14, -60, 8, 11)) },
    { w: 1.2, c: 'sneg', p: [[90, 21]].concat(zig(84, 4, -62, 7, 8, -1)) },
    { w: 1.2, p: [[-36, 4], [-36, -32]] },
  ];
  // the roads' joins with the highway (the open question of the six roads, #1554): one line. 'T': straight on, no ramps (answer 1 B);
  // 'krog': a small roundabout on the highway at each join
  const KRIZISCE = 'krog';   // Matej 5. 12.: krožišče
  const CIRCUIT = { x: 48, z: 12, rx: 18, rz: 7 };
  const RAIL = [[-130, 15], [-60, 14], [-16, 18], [30, 18], [60, 32], [130, 34]];

  function smooth(T3, p, step0) {
    const c = new T3.CatmullRomCurve3(p.map(([x, z]) => new T3.Vector3(x, 0, z)), false, 'centripetal');
    return c.getSpacedPoints(Math.max(2, Math.round(c.getLength() / (step0 || 1.6))));
  }
  function base(x, z) {   // (the land: low hills in front, the mountains at the back, the sea floor)
    const m = step(-10, -70, z);
    let y = 1.5 + (fbm(x * .03, z * .03) - .5) * 5 + m * (26 + 30 * fbm(x * .022 + 5, z * .022 - 3));
    y += 18 * Math.exp(-((x - 34) ** 2 + (z + 64) ** 2) / 300) + 12 * Math.exp(-((x + 44) ** 2 + (z + 68) ** 2) / 260) + 16 * Math.exp(-((x - 84) ** 2 + (z + 66) ** 2) / 260);
    const s = SEA(x, z); if (s > 0) y = lerp(y, -4, step(0, 10, s));
    const l = Math.hypot(x - LAKE.x, z - LAKE.z); if (l < LAKE.r + 6) y = lerp(-2, y, step(LAKE.r - 2, LAKE.r + 6, l));
    return y;
  }
  function segDist(px, pz, line) {   // (the nearest point of a polyline: its distance and the index)
    let best = 1e9;
    for (let i = 0; i < line.length - 1; i++) {
      const a = line[i], b = line[i + 1], ex = b.x - a.x, ez = b.z - a.z, ll = ex * ex + ez * ez || 1, t = clamp(((px - a.x) * ex + (pz - a.z) * ez) / ll, 0, 1);
      const d = Math.hypot(px - a.x - ex * t, pz - a.z - ez * t); if (d < best) best = d;
    }
    return best;
  }

  function build(T3, scene) {
    let verts = 0;
    const add = (mesh, n) => { scene.add(mesh); verts += mesh.geometry.attributes.position.count * (n == null ? 1 : n); return mesh; };
    const lines = ROADS.map(r => ({ r, pts: smooth(T3, r.p) })), riv = smooth(T3, RIVER, 2);
    const ov = []; for (let a = 0; a <= 64; a++) ov.push(new T3.Vector3(CIRCUIT.x + Math.cos(a / 32 * Math.PI) * CIRCUIT.rx * (1 + .25 * Math.sin(a / 16 * Math.PI)), 0, CIRCUIT.z + Math.sin(a / 32 * Math.PI) * CIRCUIT.rz));
    lines.push({ r: { w: 1.5, c: 'krog' }, pts: ov });
    if (KRIZISCE === 'krog') {   // (a ring where a road leaves the highway)
      const hw = lines[0].pts;
      for (const L of lines.slice(1, ROADS.length)) {
        const p = L.pts[0]; if (segDist(p.x, p.z, hw) > 4) continue;
        const ring = []; for (let a = 0; a <= 24; a++) ring.push(new T3.Vector3(p.x + Math.cos(a / 12 * Math.PI) * 4.2, 0, p.z + Math.sin(a / 12 * Math.PI) * 4.2));
        lines.push({ r: { w: 1.3 }, pts: ring });
      }
    }
    // the ground (flattened under the roads, the river cut in), its colours by height and slope
    const cols = NX + 1, nv = cols * (NZ + 1), pos = new Float32Array(nv * 3), col = new Float32Array(nv * 3), dx = (X1 - X0) / NX, dz = (Z1 - Z0) / NZ, road = new Float32Array(nv);
    for (let j = 0; j <= NZ; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i, x = X0 + dx * i, z = Z0 + dz * j;
      let y = base(x, z), dr = 1e9;
      for (const L of lines) if (Math.abs(L.pts[0].z - z) < 200) dr = Math.min(dr, segDist(x, z, L.pts) - L.r.w);
      const rv = segDist(x, z, riv); if (rv < 5 && SEA(x, z) < 0) y = lerp(y - 2.2, y, step(1.6, 5, rv));
      road[k] = dr; pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
    }
    const idx = [];
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * cols + i, b = a + 1, c = a + cols, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const nrm = g.attributes.normal.array;
    for (let k = 0; k < nv; k++) {
      const x = pos[k * 3], y = pos[k * 3 + 1], z = pos[k * 3 + 2], s = 1 - nrm[k * 3 + 1], n = fbm(x * .09 + 3, z * .09 - 2);
      let r = lerp(.36, .48, n), gg = lerp(.6, .7, n), b = lerp(.24, .3, n);
      const mix = (c, a) => { r = lerp(r, c[0], a); gg = lerp(gg, c[1], a); b = lerp(b, c[2], a); };
      mix([.2, .4, .2], step(.52, .66, fbm(x * .05 - 4, z * .05 + 9)) * (1 - step(30, 40, y)));   // (forest)
      mix([.5, .48, .45], Math.max(step(.3, .5, s), step(34, 46, y) * .7));                       // (rock)
      mix([.95, .97, .99], step(38, 48, y + (n - .5) * 8) * (1 - step(.55, .75, s)));             // (snow)
      mix([.86, .8, .62], (1 - step(.3, 1.4, y)) * .9);                                            // (the shore)
      col[k * 3] = r; col[k * 3 + 1] = gg; col[k * 3 + 2] = b;
    }
    g.setAttribute('color', new T3.BufferAttribute(col, 3));
    add(new T3.Mesh(g, new T3.MeshLambertMaterial({ vertexColors: true })));
    const hAt = (x, z) => {
      const fi = clamp((x - X0) / dx, 0, NX - 1e-6), fj = clamp((z - Z0) / dz, 0, NZ - 1e-6), i = fi | 0, j = fj | 0, u = fi - i, v = fj - j, k = j * cols + i;
      return lerp(lerp(pos[k * 3 + 1], pos[k * 3 + 4], u), lerp(pos[(k + cols) * 3 + 1], pos[(k + cols) * 3 + 4], u), v);
    };
    const roadAt = (x, z) => road[Math.round(clamp((z - Z0) / dz, 0, NZ)) * cols + Math.round(clamp((x - X0) / dx, 0, NX))];
    // the water: the sea and the lake as flat planes, the river a ribbon (one mesh)
    const wp = [], wi = [], quad = (a, b, c, d) => { const o = wp.length / 3; wp.push(...a, ...b, ...c, ...d); wi.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); };
    quad([40, -.6, 20], [140, -.6, -40], [-10, -.6, 95], [140, -.6, 95]);
    for (let a = 0; a < 32; a++) { const o = wp.length / 3, t0 = a / 16 * Math.PI, t1 = (a + 1) / 16 * Math.PI, R = LAKE.r + 1; wp.push(LAKE.x, -.4, LAKE.z, LAKE.x + Math.cos(t0) * R, -.4, LAKE.z + Math.sin(t0) * R, LAKE.x + Math.cos(t1) * R, -.4, LAKE.z + Math.sin(t1) * R); wi.push(o, o + 2, o + 1); }
    ribbon(riv, 2.2, (i, s) => { const p = riv[i]; return [p.x + s.x, Math.max(-.5, hAt(p.x, p.z) + .05), p.z + s.z]; }, wp, wi);
    const wg = new T3.BufferGeometry(); wg.setAttribute('position', new T3.Float32BufferAttribute(wp, 3)); wg.setIndex(wi); wg.computeVertexNormals();
    add(new T3.Mesh(wg, new T3.MeshLambertMaterial({ color: 0x4f9fd2 })));
    // the roads: asphalt (the highway with its line), gravel, the snowy one, the circuit's kerbs; the railway (one mesh, vertex colours)
    const rp = [], rc = [], ri = [], COL = { hw: [.3, .32, .35], gramoz: [.62, .55, .44], sneg: [.72, .75, .8], krog: [.28, .29, .32] };
    for (const L of lines) {
      const c = COL[L.r.c] || [.36, .37, .4], n0 = rp.length / 3;
      ribbon(L.pts, L.r.w, (i, s) => { const p = L.pts[i]; return [p.x + s.x, hAt(p.x, p.z) + .14, p.z + s.z]; }, rp, ri);
      for (let k = n0; k < rp.length / 3; k++) rc.push(...((L.r.c === 'krog' && ((k - n0) >> 1) % 4 < 1) ? [.9, .2, .2] : c));
    }
    const rails = smooth(T3, RAIL, 2), n1 = rp.length / 3;
    ribbon(rails, .7, (i, s) => { const p = rails[i]; return [p.x + s.x, hAt(p.x, p.z) + .2, p.z + s.z]; }, rp, ri);
    for (let k = n1; k < rp.length / 3; k++) rc.push(.45, .38, .32);
    const rg = new T3.BufferGeometry(); rg.setAttribute('position', new T3.Float32BufferAttribute(rp, 3)); rg.setAttribute('color', new T3.Float32BufferAttribute(rc, 3)); rg.setIndex(ri); rg.computeVertexNormals();
    add(new T3.Mesh(rg, new T3.MeshLambertMaterial({ vertexColors: true })));
    // the blocks of the places (walls, then the roofs), the trees
    const m4 = new T3.Matrix4(), q = new T3.Quaternion(), p3 = new T3.Vector3(), sc = new T3.Vector3(), cl = new T3.Color(), up = new T3.Vector3(0, 1, 0), rnd = rng(11);
    const BL = { koca: [[0, 0, 3, 2, 2.4]], hisa: [[0, 0, 7, 3, 5], [6, 2, 4, 2.4, 4]], stadion: [[0, 0, 12, 4, 12]], stolp: [[0, 0, 4, 14, 4], [5, 1, 6, 2.5, 5]],
      hala: [[0, 0, 10, 4, 6], [-7, 2, 4, 2.5, 4]], postaja: [[0, 0, 12, 3, 3.5]], tribuna: [[0, -9, 26, 4, 3]], arena: [[0, 0, 12, 4, 7]], mesto: [[-6, -4, 5, 9, 5], [0, -4, 5, 6, 5], [6, -4, 5, 11, 5], [-6, 4, 5, 6, 5], [6, 4, 5, 8, 5]],
      sola: [[0, 0, 9, 3, 5], [-9, 4, 6, .2, 6]], skladisce: [[0, 0, 18, 5, 8], [12, 3, 6, 3, 4]] };
    const WALL = [[.93, .92, .88], [.82, .86, .92], [.95, .87, .72], [.78, .82, .8]], ROOF = [[.72, .3, .24], [.36, .44, .58], [.55, .56, .6]];
    const boxes = [], tops = [];
    for (const pl of PLACES) for (const [ox, oz, w, h, d] of BL[pl.k] || BL.hisa) { const x = pl.x + ox, z = pl.z + oz, y = hAt(x, z); boxes.push([x, y, z, w, h, d]); if (h > .5 && pl.k !== 'stadion' && pl.k !== 'arena') tops.push([x, y + h, z, w, d]); pl.y = Math.max(pl.y || -1e9, y + h); }
    for (let t = 0, n = 0; n < 26 && t < 900; t++) {   // (the farmhouses)
      const x = lerp(-120, 100, rnd()), z = lerp(-20, 78, rnd()), y = hAt(x, z);
      if (SEA(x, z) > -6 || roadAt(x, z) < 3 || y > 12 || PLACES.some(p => Math.hypot(p.x - x, p.z - z) < 14)) continue;
      boxes.push([x, y, z, 3.2, 2, 2.4]); tops.push([x, y + 2, z, 3.2, 2.4]); n++;
    }
    const bx = new T3.BoxGeometry(1, 1, 1); bx.translate(0, .5, 0);
    const walls = new T3.InstancedMesh(bx, new T3.MeshLambertMaterial({ color: 0xffffff }), boxes.length); walls.frustumCulled = false;
    boxes.forEach(([x, y, z, w, h, d], i) => { walls.setMatrixAt(i, m4.compose(p3.set(x, y - .2, z), q.identity(), sc.set(w, h + .2, d))); const c = WALL[i % WALL.length]; walls.setColorAt(i, cl.setRGB(c[0], c[1], c[2])); });
    add(walls, boxes.length);
    const pr = new T3.CylinderGeometry(.5, .5, 1, 3, 1); pr.rotateZ(Math.PI / 2); pr.rotateX(Math.PI / 2); pr.rotateY(Math.PI / 2); pr.scale(1, .6, 1.15); pr.translate(0, .25, 0);
    const roofs = new T3.InstancedMesh(pr, new T3.MeshLambertMaterial({ color: 0xffffff }), tops.length); roofs.frustumCulled = false;
    tops.forEach(([x, y, z, w, d], i) => { roofs.setMatrixAt(i, m4.compose(p3.set(x, y, z), q.identity(), sc.set(w * 1.05, Math.min(w, d) * .5, d * 1.05))); const c = ROOF[i % ROOF.length]; roofs.setColorAt(i, cl.setRGB(c[0], c[1], c[2])); });
    add(roofs, tops.length);
    const tg = new T3.ConeGeometry(1, 1, 6); tg.translate(0, .5, 0);
    const NT = 900, trees = new T3.InstancedMesh(tg, new T3.MeshLambertMaterial({ color: 0xffffff }), NT); trees.frustumCulled = false;
    let n = 0;
    for (let t = 0; n < NT && t < 20000; t++) {
      const x = lerp(-128, 128, rnd()), z = lerp(-90, 82, rnd()), y = hAt(x, z);
      if (SEA(x, z) > -3 || y < .6 || y > 36 || roadAt(x, z) < 2.5 || Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r + 3 || segDist(x, z, riv) < 4) continue;
      if (rnd() > .1 + 1.1 * step(.45, .66, fbm(x * .05 - 4, z * .05 + 9)) || PLACES.some(p => Math.abs(p.x - x) < 11 && Math.abs(p.z - z) < 9)) continue;
      const h = lerp(2.6, 5, rnd()), w = h * .34;
      trees.setMatrixAt(n, m4.compose(p3.set(x, y - .3, z), q.setFromAxisAngle(up, rnd() * 6.28), sc.set(w, h, w)));
      trees.setColorAt(n, cl.setRGB(lerp(.12, .22, rnd()), lerp(.32, .46, rnd()), lerp(.16, .22, rnd()))); n++;
    }
    trees.count = n; add(trees, n);
    for (const pl of PLACES) pl.top = { x: pl.x, y: (pl.y || hAt(pl.x, pl.z)) + 1, z: pl.z };
    return { verts, hAt, bounds: { x0: -95, x1: 95, z0: -70, z1: 66 } };
  }
  // a ribbon along points (half width w): pt(i, side) gives a vertex; side is the normal scaled by ±w
  function ribbon(pts, w, pt, P, I) {
    const o = P.length / 3;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1;
      P.push(...pt(i, { x: -tz / l * w, z: tx / l * w }), ...pt(i, { x: tz / l * w, z: -tx / l * w }));
    }
    for (let i = 0; i < pts.length - 1; i++) { const a = o + i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }

  // the four race categories of the map (#1554): RALLY (rally car or a gravel road), OPEN ROADS (def.open),
  // STREET RACE (a city track), CIRCUIT (the rest). An event goes where most of its tracks go; one rally track makes it RALLY.
  const KAT = ['circuit', 'street', 'openroads', 'rally'];
  const makadam = (d) => d.roadSurface === 'makadam' || (Array.isArray(d.surf) && d.surf.some(s => s && s[2] === 'makadam'));
  function vrstaProge(d) {
    if (!d) return 'circuit';
    if (d.rally || makadam(d)) return 'rally';
    if (d.open) return 'openroads';
    if (d.zivali && d.zivali.city) return 'street';
    return 'circuit';
  }
  function kategorija(ev, defs) {
    const by = new Map((defs || []).map(d => [d.id, d])), n = { circuit: 0, street: 0, openroads: 0, rally: 0 };
    for (const id of (ev && ev.tracks) || []) n[vrstaProge(by.get(id))]++;
    if (n.rally) return 'rally';
    return KAT.reduce((a, k) => n[k] > n[a] ? k : a, 'circuit');
  }

  window.AtlasSvet = { build, PLACES, at, KAT, vrstaProge, kategorija, KRIZISCE };
})();
