// The head lamps' fan on the ground (js/render.js beamFit): at night every point of the player's fan lies 8 cm over the surface the cars
// stand on, also across a banked bend, where the banking's tilt counts once (the props' floor already gives it on the asphalt: counted
// twice, the fan hung up to 2 m over the road on one side and lay as deep under it on the other). Zandvoort's banked bends (the floor's
// table and Track.bank), measured two ways: against the road as Core has it (the height the wheels stand on) and against the drawn world
// (a ray straight down on the meshes); a flat stretch of the same track beside them.
//   node tests/browser/soj.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('head lamps: the fan lies on the ground (a banked bend)');
const srv = await serve();
const browser = await launch();
const SET = { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', weather: 'dry', tod: 'night', season: 'summer' };
// the player set down at the track's s (m) and d (m, + right), settled, a few frames drawn; then every point of its fan measured
const measure = (page, s, d) => page.evaluate(async ([s, d]) => {
  const g = window.__game, R = g.race, Tr = R.track, P = R.player, raf = () => new Promise(r => requestAnimationFrame(r)); g.pause();
  const i = Tr.idx(((s % Tr.len) + Tr.len) % Tr.len);
  for (const c of R.cars) if (c !== P) c.place(Tr.px[i] + 3000, Tr.pz[i] + 3000, 0);   // (the rivals away: only the world under the fan)
  P.place(Tr.px[i] + Tr.nx[i] * d, Tr.pz[i] + Tr.nz[i] * d, Tr.hd[i]); if (Tr.hasElev) P.y = P.py = Tr.hy[i];
  P.q = Tr.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = P.vz = 0;
  for (let k = 0; k < 60; k++) { P.vx = 0; P.vz = 0; P.w = 0; P.inThr = 0; P.inBrk = 1; P.inSteer = 0; R.step(1 / 120); }   // (settled on its wheels, as tools/shot.mjs)
  Render.resetCam(); for (let k = 0; k < 6; k++) { Render.frame(1 / 60, 1, P, 'chase', {}); await raf(); }
  const v = Render.viewOf(P), b = v && v.beam; if (!b || !b.visible) return { beam: false };
  Render.scene.updateMatrixWorld(true);
  const grps = new Set(); for (const c of R.cars) { const w = Render.viewOf(c); if (w) grps.add(w.grp); }
  const ofCar = (o) => { for (let p = o; p; p = p.parent) if (grps.has(p)) return true; return false; };
  const A = b.geometry.attributes.position, q = {}, bk = { dy: 0, sl: 0 }, o = new THREE.Vector3(), rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0);
  let n = 0, coreLo = 9, coreHi = -9, rayLo = 9, rayHi = -9, rays = 0, bank = 0, over = '';
  for (let k = 0; k < A.count; k++) {
    o.set(A.getX(k), A.getY(k), A.getZ(k)); b.localToWorld(o); Tr.query(o.x, o.z, -1, q);
    if (!(Math.abs(q.d) <= Tr.w - 0.3) || (q.k >= 0 && q.fb > 0)) continue;   // (the points on the asphalt: there Core's road is the drawn one)
    const dy = Tr.bank ? Tr.bankAt(q.s, q.d, bk).dy : 0, gap = o.y - (Tr.yAt(q) + dy); n++; bank = Math.max(bank, Math.abs(dy));
    coreLo = Math.min(coreLo, gap); coreHi = Math.max(coreHi, gap);
    rc.set(new THREE.Vector3(o.x, o.y + 30, o.z), dn); rc.far = 80;
    const h = rc.intersectObjects(Render.scene.children, true).find(h => h.object.isMesh && h.object.visible && !ofCar(h.object) && !(h.object.material && h.object.material.transparent) && h.point.y < o.y + 1.2);   // (what hangs over the road, the start's lights and the like, is not the road: the first thing under 1.2 m over the fan)
    if (h) { rays++; if (o.y - h.point.y < rayLo) { rayLo = o.y - h.point.y; over = (h.object.name || h.object.parent && h.object.parent.name || h.object.geometry.type) + '@' + (h.point.y - (Tr.yAt(q) + dy)).toFixed(2); } rayHi = Math.max(rayHi, o.y - h.point.y); }
  }
  const r3 = (x) => +x.toFixed(3);
  return { beam: true, points: A.count, n, rays, bank: r3(bank), core: [r3(coreLo), r3(coreHi)], ray: [r3(rayLo), r3(rayHi)], floor: !!R.propFloor, hasBank: !!Tr.bank, over };
}, [s, d]);
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', SET, { width: 844, height: 390 }, { seed: 11 });
  await page.goto(srv.base + '/index.html?proga=zandvoort&t=0.5');
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  // the most banked sample of the track (s, m): the fan starts 12 m before it, so the bend's steepest part lies under it
  const sB = await page.evaluate(() => { const Tr = window.__game.race.track; let m = 0, j = 0; if (Tr.bank) for (let i = 0; i < Tr.N; i++) if (Tr.bank[i] > m) { m = Tr.bank[i]; j = i; } return { s: j * Tr.ds, m, len: Tr.len, floor: !!window.__game.race.propFloor }; });
  T.check('Zandvoort: a banked bend and the props\' floor (the case measured)', sB.m > 0.05 && sB.floor, JSON.stringify(sB));
  for (const [name, s, d, banked] of [['the most banked bend, on the right of the road', sB.s - 12, 3.3, true], ['the same bend, on the left', sB.s - 12, -3.3, true], ['the start straight', 0, 0, false]]) {
    const r = await measure(page, s, d), det = JSON.stringify(r);
    T.check(`${name}: the fan drawn, most of its points on the asphalt`, r.beam && r.n >= 60 && r.rays >= r.n * 0.9, det);
    if (!r.beam) continue;
    if (banked) T.check(`${name}: the banking under the fan is real (over 0.3 m at some point)`, r.bank > 0.3, det);
    T.check(`${name}: every point 8 cm over the road the cars stand on (within 2 cm)`, r.core[0] > 0.06 && r.core[1] < 0.10, det);
    // (the drawn world under each point: the road itself is under the fan; a kerb or a mark of the start stands up to ~13 cm over the road, so
    // 15 cm of it over the fan is let through. The double banking this test was written for put the road 1.1 m over the fan and 1.9 m under it)
    T.check(`${name}: no point more than 0.15 m under what is drawn there, none more than 0.3 m over it`, r.ray[0] > -0.15 && r.ray[1] < 0.3, det);
  }
  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
