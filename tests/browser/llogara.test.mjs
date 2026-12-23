// Llogara, Albanija (js/world-llogara.js, docs/proge/llogara.md): the dodelava's coast and forest, built as the game builds them. The coast
// below the pass (llCoast, tools/llogara/obala.py) is made at the first World.update, after the far view (irFar): its own mesh on the far
// view's material and in its group, 5x5 triangle pairs a far cell (50 m instead of 250 m), the far view's own triangles in those cells taken
// out, the far view's water in the sea's blue (st.sea); then moved with the camera (FAR.upd) with the far view. The forest of the national park
// (LOOK.tree over the shared builder's trees): black pine most of it (~2/3), the fir in the rest (lone pines on the open ground counted apart). No page
// errors.
// The animals and the things by the road (World.life, js/world-zivali.js) at every level of the graphics: none in a building, on a car park or on
// the road (out.lifeAvoid of js/world-llogara-faza3.js).
//   node tests/browser/llogara.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('Llogara: the coast below the pass, the forest');
// every point of the animals and the things in the group 'life' (an animal of a herd with the metres it steps about, one alone along its way)
// against the plans of the buildings, the outlines of the car parks and the barrier line; w = the worst of each, for the message
const lifeWhere = () => {
  const W = Render.world, K = (W.llogara || {}).lifeKeep, ls = W.lifeStats, T = window.__game.race.track, sS = T.startS || 0, n = { house: 0, park: 0, road: 0 }, w = {}, seen = { things: 0, herd: 0, live: 0 };
  if (!K || !ls) return null;
  const seg = (q, x, z) => { let c = false, d = 1e9; for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) { const ax = q[j], az = q[j + 1], bx = q[i], bz = q[i + 1], dx = bx - ax, dz = bz - az;
    if ((bz > z) !== (az > z) && x < (ax - bx) * (z - bz) / (az - bz) + bx) c = !c; const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(ax + dx * t - x, az + dz * t - z)); } return c ? -d : d; };
  const near = (x, z) => { let b = 0, m = 1e18; for (let i = 0; i < T.px.length; i++) { const d = (T.px[i] - x) ** 2 + (T.pz[i] - z) ** 2; if (d < m) { m = d; b = i; } } return Math.round(b * T.ds - sS); };
  const hit = (k, x, z) => { if (!n[k]++) w[k] = near(x, z) + ' m'; };
  const at = (x, z, r) => {
    for (const [bx, bz, L, B, an] of K.blds) { const c = Math.cos(an), s = Math.sin(an), dx = x - bx, dz = z - bz; if (Math.abs(dx * c + dz * s) < L / 2 + r && Math.abs(dz * c - dx * s) < B / 2 + r) { hit('house', x, z); break; } }
    if (K.parks.some(q => seg(q, x, z) < r) || K.pulls.some(p => Math.hypot(x - p[0], z - p[1]) < p[2] + r)) hit('park', x, z);
    if (World.api.clearance(x, z) <= r) hit('road', x, z);
  };
  W.root.getObjectByName('life').traverse(m => {
    if (!m.isMesh || m.name !== 'life' || !m.geometry.attributes.position) return;
    const G = m.geometry.attributes, P = G.position.array;
    if (((W.dyn.life || {}).live || []).some(a => a.m === m)) return;   // (those alone: their ways, below)
    for (let v = 0; v < P.length / 3; v++) { const x = P[3 * v], z = P[3 * v + 2];
      if (G.aM && G.aM.array[4 * v] >= 50) { const A = G.aL.array, c = Math.cos(A[4 * v + 3]), s = Math.sin(A[4 * v + 3]); seen.herd++; at(A[4 * v] + x * c + z * s, A[4 * v + 2] - x * s + z * c, G.aM.array[4 * v + 2]); }
      else { seen.things++; at(x, z, 0); } }
  });
  for (const a of (W.dyn.life || {}).live || []) { seen.live++; if (a.mode === 'walk') for (let d = 0; d <= a.L; d += 0.5) at(a.x0 + Math.sin(a.yaw0) * d, a.z0 + Math.cos(a.yaw0) * d, 1); else if (a.x0 !== undefined) at(a.x0, a.z0, a.rad + 1); }
  return { n, w, seen, places: ls.at.length, things: ls.things, animals: ls.animals, tier: World.api.LOD.tier, blds: K.blds.length, parks: K.parks.length, pulls: K.pulls.length, people: W.peopleStats || null };
};
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase' }, { width: 640, height: 360 }, { seed: 7 });
  await startTrack(page, 'llogara');
  const r = await page.evaluate(() => {
    const g = window.__game, R = g.race, W = Render.world, st = W.llogara || {}, FAR = W.dyn && W.dyn.irFar;
    g.pause();
    for (let k = 0; k < 3; k++) World.update(W, R.time + k * 0.1, R.player, Render.camera, null, R);   // (the first builds the coast; then moved)
    let coast = null; W.root.traverse(o => { if (o.name === 'llCoast') coast = o; });
    const F = R.track.def.farDem, nx = F.nx, n0 = nx * F.nz, FI = FAR ? FAR.mesh.geometry.index.array : [];
    const src = [...document.scripts].map(s => s.src).find(s => /world-llogara\.js/.test(s));
    // the far view's triangles still in the coast's cells (none should be: the coast's own mesh draws them)
    let left = 0; const cells = new Set();
    if (coast && FAR) {
      const P = coast.geometry.attributes.position.array;
      for (let v = 0; v < P.length / 3; v++) cells.add(Math.floor((P[3 * v] - F.x0) / F.cell - 1e-6) + ',' + Math.floor((P[3 * v + 2] - F.z0) / F.cell - 1e-6));
      // (a cell is the coast's when all four of its corners' nodes are the coast's own: only cells fully inside count)
      const inside = (ci, cj) => cells.has(ci + ',' + cj) && cells.has((ci - 1) + ',' + cj) && cells.has(ci + ',' + (cj - 1)) && cells.has((ci - 1) + ',' + (cj - 1)) && cells.has((ci + 1) + ',' + cj) && cells.has(ci + ',' + (cj + 1)) && cells.has((ci + 1) + ',' + (cj + 1));
      for (let t = 0; t < FI.length; t += 3) { const A = FI[t], B = FI[t + 1], C = FI[t + 2]; if (A >= n0 || B >= n0 || C >= n0) continue;
        const ci = Math.floor(((A % nx) + (B % nx) + (C % nx)) / 3), cj = Math.floor((Math.floor(A / nx) + Math.floor(B / nx) + Math.floor(C / nx)) / 3); if (inside(ci, cj)) left++; }
    }
    // the sea: the far view's wet nodes (def.farDem.lake) in the sea's blue (the look's far.wet; the shared far view paints them so, or out.dyn.ext)
    let wet = 0, blue = 0;
    if (FAR) { const col = FAR.mesh.geometry.attributes.color.array; for (let k = 0, v = 0, i = 0; k < F.lake.length; k++, v ^= 1) for (let q = 0; q < F.lake[k]; q++, i++) if (v) { wet++;
      if (Math.abs(col[3 * i] - 0.04) < 0.01 && Math.abs(col[3 * i + 1] - 0.22) < 0.01 && Math.abs(col[3 * i + 2] - 0.42) < 0.01) blue++; } }
    return { wet, blue, st, coast: coast ? { verts: coast.geometry.attributes.position.count, tris: coast.geometry.index.count / 3, sameMat: coast.material === FAR.mesh.material, sameParent: coast.parent === FAR.mesh.parent, visible: coast.visible === FAR.mesh.visible } : null,
      far: !!FAR, left, src: !!src, theme: R.track.def.id };
  });
  const s = r.st, c = r.coast, f = s.forest || {};
  T.check('the world: js/world-llogara.js loaded, its stats (out.llogara) there', r.src && r.theme === 'llogara' && s.coast !== undefined, JSON.stringify(Object.keys(s)));
  T.check('coast: built at the first update, its own mesh (5x5 triangle pairs a far cell) on the far view\'s material and in its group, shown with it',
    !!c && r.far && s.coast > 5000 && c.verts === s.coast && c.tris === s.coastTris && s.coastTris % 50 === 0 && c.sameMat && c.sameParent && c.visible,
    c ? `${s.coast} nodes, ${s.coastTris} triangles (${s.coastTris / 50} far cells)` : 'no llCoast mesh');
  T.check('coast: none of the far view\'s own triangles left in its cells', r.left === 0, `${r.left} left`);
  T.check('sea: the far view\'s water (the Ionian Sea) in the sea\'s blue, not the tarns\' grey-green', r.wet > 1000 && r.blue === r.wet, `${r.blue} of ${r.wet} wet nodes (recoloured at the update: ${s.sea})`);
  const pf = f.pine / Math.max(1, f.pine + f.fir);
  T.check('forest: black pine most of the national park\'s forest (~2/3), the fir in the rest', f.pine > 100 && f.fir > 30 && pf > 0.55 && pf < 0.8,
    `${f.pine} pines, ${f.fir} firs (${Math.round(pf * 100)} % pine), ${f.lone} lone pines`);
  T.check('the open top: the lone pines wind-bent, the stop sign, the eight side roads of js/world-llogara-obcestje.js', s.flags > 0 && s.stops === 1 && (s.tracks || []).length === 8 && s.tracks.every(t => t[1] > 6),
    `${s.flags} bent pines, ${s.stops} stop sign, tracks ${JSON.stringify(s.tracks)}`);
  // the third phase (js/world-llogara-faza3.js, the footpaths in js/world-realizem15-llogara.js)
  const h = s.housesMl || [], o = s.housesMlOut || [];
  T.check('the third phase: the two car parks and the steps drawn outside the barrier line, the guidepost, the lift gate and the gate, six footpaths', (s.parks || []).length === 2 && s.steps === 34 && s.stepsFree > 0.3 && !!s.guide2 && (s.gates || [])[0] < 30 && (s.paths || []).length === 6 && s.paths.every(p => p[1] > 20),
    JSON.stringify({ parks: s.parks, steps: s.steps, stepsFree: s.stepsFree, guide2: s.guide2, gateOut: s.gates, paths: s.paths }));
  T.check('the third phase: the 37 machine-read buildings each stand (at most 10 m back) or are left out for a reason', h.length > 20 && h.length + o.length === 37 && h.every(b => b[2] <= 10) && o.every(b => /^(road|building|room|slope)$/.test(b[1])),
    `${h.length} stand, left out ${JSON.stringify(o)}`);
  T.check('the third phase: the foot of the two houses right of the road at ~470 and ~510 m is a stone wall in courses, the first one\'s in storeys with windows', (s.stoneFoot || []).length === 2 && s.stoneFoot.every(n => n > 50) && (s.footWindows || []).length === 1 && s.footWindows[0] >= 5, `${JSON.stringify(s.stoneFoot)} stones, ${JSON.stringify(s.footWindows)} windows`);
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
  // the animals and the things by the road, at each level of the graphics (a page each)
  for (const [quality, detail, tier] of [['normal', 'low', 0], ['normal', 'med', 1], ['high', 'high', 2]]) {
    let p = page, er = errors;
    if (tier) { const o = await openGame(browser, srv.base + '/index.html', { quality, detail, shadows: 1, camera: 'chase' }, { width: 640, height: 360 }, { seed: 7 }); p = o.page; er = o.errors; await startTrack(p, 'llogara'); await p.evaluate(() => window.__game.pause()); }
    const l = await p.evaluate(lifeWhere);
    T.check(`animals and things, detail ${detail}: none in a building, on a car park or on the road`, !!l && l.tier === tier && l.blds > 20 && l.parks === 2 && l.places > 10 && l.seen.things > 0 && !l.n.house && !l.n.park && !l.n.road && !er.length,
      JSON.stringify(l) + er.slice(0, 3).join(' | '));
    if (tier) await p.close();
  }
} finally {
  await browser.close(); await srv.close();
}
T.done();
