// The parts of the old bodies seen in the race too, not in the garage only (B775; the garage: garaza-ostanek-deli): BURJA R7, VIHAR V8 and
// STRELA EV on Jezero with each of the rims, the tyres, the nuts (STRELA EV: the cooling outlets) alone: the race's own car (its view laid in
// a scene of its own, still) looks different from the stock one, so nothing of its body or plates hides the part (SAMUM 4x4, TAIFUN LM and
// FORMULA ORKAN in the race, and what lies behind a shut hatch: garaza-ostanek-deli's own lane, B799)
//   node tests/browser/garaza-ostanek-dirka.test.mjs [car id]   (that car alone; else two at once, each in a page of its own)
// @run with ^js\/(render|core)\.js$|^js\/deli\/|^js\/data\/deli\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('garaza-ostanek-dirka');
const srv = await serve();
const browser = await launch();
const ONLY = process.argv[2] || '', KOL = ['platisca', 'gume', 'matice'];
const CARS = { rally: KOL, muscle: KOL, ev: KOL.concat('auspuh') }, tek = ONLY ? [ONLY] : Object.keys(CARS), errs = [];
// the race: one car, its stock look twice (the same picture) and with each part
const race = async (page, id, deli) => {
  await page.evaluate(([id, d]) => localStorage.setItem('tdgp-career', JSON.stringify({ v: 1, on: false, money: 0, races: 0, wins: 0, cars: [id], upg: {}, garage: { car: id, cars: { [id]: { deli: d, color: 2, stripe: true, cond: {}, have: {}, num: 42 } } } })), [id, deli]);
  await page.goto(srv.base + '/index.html'); await page.waitForFunction(() => window.__game && window.__game.onAction, null, { timeout: 120000 });
  await page.evaluate((id) => { window.__game.S.car = Core.MODELS.findIndex(m => m.id === id); }, id); await startTrack(page, 'jezero');
  return page.evaluate(() => {
    const P = window.__game.race.player, v = Render.viewOf(P), N = 240, g = v.grp, up = g.parent, sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 200), px = [];
    const R = new THREE.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: false }); R.setPixelRatio(1); R.setSize(N, N, false); R.setClearColor(0x8899aa);
    sc.add(new THREE.HemisphereLight(0xffffff, 0x777777, 1)); const sun = new THREE.DirectionalLight(0xffffff, 0.8); sun.position.set(3, 6, 4); sc.add(sun);
    const wheels = v.wf.concat(v.wr), zero = (o) => { o.rotation.set(0, 0, 0); };
    sc.add(g); g.position.set(0, 0, 0); zero(g); if (v.bodyG) { zero(v.bodyG); v.bodyG.position.y = 0; } wheels.forEach(w => { if (w && w.rotation) zero(w); }); if (v.blob) v.blob.visible = false;
    for (const d of [[0.85, 0.42, 0.7], [-0.85, 0.42, -0.7], [-1, 0.2, 0]]) { cam.position.set(...d).normalize().multiplyScalar(10); cam.position.y += 0.5; cam.lookAt(0, 0.5, 0);
      R.render(sc, cam); const b = new Uint8Array(N * N * 4), gl = R.getContext(); gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, b); px.push(Array.from(b)); }
    up.add(g); R.dispose();
    return { id: P.m.id, deli: P.deli || {}, wheels: wheels.length, px };
  });
};
const raceLane = async () => {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { carId: 'rally', carV: 3, color: 0 }, { width: 480, height: 270 });
  const diff = (A, B) => A.map((a, v) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i] - B[v][i]), Math.abs(a[i + 1] - B[v][i + 1]), Math.abs(a[i + 2] - B[v][i + 2])) > 20) n++; return n; });
  for (let id; (id = tek.shift());) {
    const s0 = await race(page, id, {}), s1 = await race(page, id, {}), same = diff(s0.px, s1.px), car = s0.px.map(p => { let n = 0; for (let i = 0; i < p.length; i += 4) if (p[i] !== p[0] || p[i + 1] !== p[1] || p[i + 2] !== p[2]) n++; return n; }), res = [];
    for (const el of CARS[id]) { const r = await race(page, id, { [el]: 6 }); res.push([el, r.id === id && r.deli[el] === 6, diff(s0.px, r.px)]); }
    console.log(id, 'race', JSON.stringify({ car, same, res }));
    T.check(id + ' in the race: its picture steady, the car in it', s0.id === id && Math.min(...car) > 1000 && Math.max(...same) <= 3, JSON.stringify([s0.id, car, same]));
    T.check(id + ' in the race: each part drawn and not hidden', res.every(r => r[1] && r[2].reduce((a, b) => a + b, 0) > 25), JSON.stringify(res));
  }
  errs.push(...errors);
};
try {
  await Promise.all([raceLane(), ...(ONLY ? [] : [raceLane()])]);
  T.check('no page errors', !errs.length, errs.slice(0, 5).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
