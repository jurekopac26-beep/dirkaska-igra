// The car's paint under the sun behind the camera (js/render.js: CG_WHITE, before the roll-off CG_ROLL; the cars' sun glint CG_GLINT and
// Pikes Peak's PK_GLINT both end with it). Where the camera behind the car mirrors the sun in the flat roof, bonnet and boot, the glint and
// the material's own highlight used to cover the whole panel with white: a red car's roof came out cream, parts of it pure white (Zürich
// at the start and at 650 m, Chapman's Peak at 4050-4600 m, Pikes Peak at eight places). Now the white laid over the paint grows ever
// slower towards a cap and the panel stays in its own hue:
//  - Zürich, 650 m, by day, the camera behind the car, a red, a white and a blue car: little of the car is pure white (the start number's
//    roundel and the stripes are) and the red and the blue car keep their colour (mean saturation of the car's pixels)
//  - a place where the sun is not mirrored (Zürich, 1500 m): the red car as it was
//  - the garage and the showroom are not touched (uCgSh 0 there: the cap is off with the roll-off), no new draw call (the same materials)
//   node tests/browser/avto-osvetlitev.test.mjs
// @run 120 s
// @run with ^js/render\.js$
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('Car paint: the sun behind the camera does not wash it out to white');
const srv = await serve();
const browser = await launch();
// the car on the ideal line m metres after the start, standing; the view behind it drawn with and without the car: the car's pixels are
// the ones that differ (its shadow on the road, in both pictures, left out). Of them: the share with every channel at 250 or more (white), the mean
// saturation (max - min) / max of the paint (the dark grey pixels, tyres and glass, left out), the mean luma
const MEASURE = async (m) => {
  const g = window.__game, R = g.race, Tr = R.track, P = R.player, raf = () => new Promise(r => requestAnimationFrame(r));
  g.pause(); Render.resize();
  const s = Tr.startS + m, i = Tr.idx(((s % Tr.len) + Tr.len) % Tr.len), off = Tr.rl ? Tr.rl[i] : 0;
  P.place(Tr.px[i] + Tr.nx[i] * off, Tr.pz[i] + Tr.nz[i] * off, Tr.hd[i]); if (Tr.hasElev) P.y = P.py = Tr.hy[i];
  P.q = Tr.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = P.vz = 0;
  for (let k = 0; k < 60; k++) { for (const c of R.cars) { c.vx = 0; c.vz = 0; c.w = 0; } P.inThr = 0; P.inBrk = 1; P.inSteer = 0; R.step(1 / 120); }
  Render.resetCam(); for (let k = 0; k < 6; k++) { Render.frame(1 / 60, 1, P, 'chase', {}); await raf(); }
  const others = R.cars.filter(c => c !== P).map(c => Render.viewOf(c)).filter(v => v && v.grp.visible);
  for (const v of others) v.grp.visible = false;
  // (the second picture leaves out the car, not its shade: its materials write neither colour nor depth, so it still throws the sun's shadow and
  // stands on its soft contact shade (v.blob, js/render-stik.js). Hidden whole, the pale rims of both on a light road counted as grey paint.
  // The brake lamps' red glow, points of their own over the car's tail and the road, is off in both: how much of it counted hung on the road's lightness)
  const pv = Render.viewOf(P), mats = new Set(); pv.grp.traverse(o => { if (o.material && o !== pv.blob) [].concat(o.material).forEach(m => mats.add(m)); });
  const pts = Render.scene.children.filter(o => o.isPoints && o.visible); for (const o of pts) o.visible = false;
  const a = Render.snapshot(P, 'chase', 960), was = [...mats].map(m => [m, m.colorWrite, m.depthWrite]); for (const m of mats) m.colorWrite = m.depthWrite = false;
  const b = Render.snapshot(P, 'chase', 960); for (const [m, c, d] of was) { m.colorWrite = c; m.depthWrite = d; } for (const o of pts) o.visible = true; for (const v of others) v.grp.visible = true;
  const w = a.width, h = a.height, A = a.getContext('2d').getImageData(0, 0, w, h).data, B = b.getContext('2d').getImageData(0, 0, w, h).data;
  let n = 0, nP = 0, white = 0, sumS = 0, sumL = 0;   // (nP: the paint's, without the dark grey ones, the tyres and the glass, light road or dark)
  for (let o = 0; o < w * h * 4; o += 4) {
    if (Math.max(Math.abs(A[o] - B[o]), Math.abs(A[o + 1] - B[o + 1]), Math.abs(A[o + 2] - B[o + 2])) < 14) continue;
    const mx = Math.max(A[o], A[o + 1], A[o + 2]), mn = Math.min(A[o], A[o + 1], A[o + 2]), L = 0.299 * A[o] + 0.587 * A[o + 1] + 0.114 * A[o + 2], L0 = 0.299 * B[o] + 0.587 * B[o + 1] + 0.114 * B[o + 2];
    if (L < L0 - 4 && mx - mn < 40 && L < 110) continue;
    n++; if (mn >= 250) white++; sumL += L; if (mx - mn >= 40 || L >= 110) { nP++; sumS += (mx - mn) / mx; }
  }
  const sc = Render.scene, sun = sc.children.find(o => o.isDirectionalLight), cm = Render.camera;
  const sd = sun.position.clone().sub(sun.target.position).normalize(), vd = cm.position.clone().sub(new THREE.Vector3(P.x, P.y || 0, P.z)).normalize();
  return { n, white: white / Math.max(1, n) * 100, S: sumS / Math.max(1, nP), L: sumL / Math.max(1, n), nh: sd.add(vd).normalize().y, col: Render.viewOf(P).color };
};
try {
  // (colour 0 red, 1 white, 2 blue: game.js PLAYER_COLORS; carV 2 so that the chosen car and colour hold)
  for (const [col, name, maxWhite, minS] of [[0, 'red', 6.5, 0.35], [2, 'blue', 7, 0.34], [1, 'white', 15, 0]]) {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer', color: col, car: 4, carV: 2 }, { width: 640, height: 360 });
    await page.goto(srv.base + '/index.html?proga=zurich&t=0.5');
    await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
    const r = await page.evaluate(MEASURE, 650), d = `${r.n} pixels, white ${r.white.toFixed(1)} %, saturation ${r.S.toFixed(2)}, luma ${r.L.toFixed(0)}, sun mirrored ${r.nh.toFixed(2)}`;
    T.check(`Zürich 650 m, ${name} car: the sun is mirrored in the roof (the place of the fault)`, r.n > 1500 && r.nh > 0.95, d);
    T.check(`Zürich 650 m, ${name} car: little of it pure white (at most ${maxWhite} %)`, r.white <= maxWhite, d);
    if (minS) T.check(`Zürich 650 m, ${name} car: it keeps its colour (saturation at least ${minS})`, r.S >= minS, d);
    if (col === 0) {
      const c = await page.evaluate(MEASURE, 1500), dc = `${c.n} pixels, white ${c.white.toFixed(1)} %, saturation ${c.S.toFixed(2)}, luma ${c.L.toFixed(0)}, sun mirrored ${c.nh.toFixed(2)}`;
      T.check('Zürich 1500 m, red car (the sun not mirrored): as it was (saturation 0.36-0.46, luma 128-158)', c.nh < 0.9 && c.S >= 0.36 && c.S <= 0.46 && c.L >= 128 && c.L <= 158, dc);
      T.check('the mirrored place is no longer far lighter than the other (luma within 22)', r.L - c.L <= 22, `${r.L.toFixed(0)} against ${c.L.toFixed(0)}`);
    }
    T.check(`no page errors (${name})`, !errors.length, errors.slice(0, 5).join(' | '));
    await ctx.close();
  }
} finally { await browser.close(); await srv.close(); }
T.done();
