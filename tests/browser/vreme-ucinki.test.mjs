// The weather's effects on a road over 10 km (js/render-vreme.js, js/render.js darkStep): before a dry thunderstorm the sky closes and
// the light dims (and comes back as it was: Pikes Peak's own light of the altitude must not take the dimmed light for a new theme),
// the thunderstorm's lightning is far away, the wind carries leaves (more in the thunderstorm, none in the snow), the hail falls as its
// own points. Without a schedule's weather nothing of this is drawn.
//   node tests/browser/vreme-ucinki.test.mjs
// @run 40 s
// @run with ^js/render(-vecer|-vreme)?\.js$|^js/vreme-ucinki\.js$
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('weather effects over 10 km');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer' }, { width: 960, height: 540 }, { seed: 11 });
  await page.goto(srv.base + '/index.html?proga=pikes&t=0.5', { timeout: 180000 });
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
  const r = await page.evaluate(() => {
    const g = window.__game, P = g.race.player, S = Render.scene; g.pause();
    const run = (W, n) => { Render.setVreme(W); for (let k = 0; k < n; k++) Render.frame(0.1, 1, P, 'chase', {}); };
    const lum = () => { const c = Render.snapshot(P, 'chase', 160), x = c.getContext('2d'), w = c.width, h = c.height; let d;
      if (x) d = x.getImageData(0, 0, w, h).data; else { const k = document.createElement('canvas'); k.width = w; k.height = h; const y = k.getContext('2d'); y.drawImage(c, 0, 0); d = y.getImageData(0, 0, w, h).data; }
      let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.3 * d[i] + 0.6 * d[i + 1] + 0.1 * d[i + 2]; return s / (d.length / 4) / 255; };
    const vis = (n) => { const m = S.getObjectByName(n); return !!(m && m.visible); };
    const W0 = { k: '', s: 0, rain: 0, prep: 0, hail: 0, snow: 0 }, o = {};
    run(null, 3); o.none = Object.assign({ lum: lum(), hail: vis('vreme-hail'), leaf: vis('vreme-leaf') }, Render.vreme);
    run(Object.assign({}, W0, { prep: 1 }), 80); o.prep = Object.assign({ lum: lum(), leaf: vis('vreme-leaf') }, Render.vreme);
    run(Object.assign({}, W0, { k: 'nevihta', s: 1, storm: true }), 60); o.storm = Object.assign({ lum: lum() }, Render.vreme);
    run(Object.assign({}, W0, { k: 'toca', s: 1, rain: 0.4, hail: 1 }), 40); o.hail = Object.assign({ pts: vis('vreme-hail') }, Render.vreme);
    run(Object.assign({}, W0, { k: 'sneg2', s: 1, snow: 0.66 }), 80); o.snow = Render.vreme;
    const U = window.VremeUcinki; o.mid = [1, 2, 3].map((d) => { U.step(g.race, { k: 'sneg' + d, s: 1, snow: d }); return U.info.mid; });   // (the snow over the centre line)
    U.step(g.race, { k: '', s: 0, snow: 0 });
    run(null, 3); Render.setTodK(0); Render.rainbow(true); for (let k = 0; k < 80; k++) Render.frame(0.1, 1, P, 'chase', {}); o.bow = Render.bow; Render.rainbow(false);
    run(null, 120); o.back = Object.assign({ lum: lum(), hail: vis('vreme-hail'), leaf: vis('vreme-leaf') }, Render.vreme);
    return o;
  });
  T.check('no schedule weather: nothing drawn', r.none.dark === 0 && !r.none.hail && !r.none.leaf && !r.none.far, JSON.stringify(r.none));
  T.check('before the thunderstorm: the light dims, not to black', r.prep.dark > 0.9 && r.prep.lum < r.none.lum * 0.9 && r.prep.lum > r.none.lum * 0.35, JSON.stringify([r.none.lum, r.prep.lum]));
  T.check('before the thunderstorm: leaves in the wind', r.prep.leaf && r.prep.leaves > 0.4, JSON.stringify(r.prep));
  T.check('dry thunderstorm: dark, lightning far, more leaves', r.storm.dark > 0.9 && r.storm.far === true && r.storm.leaves > r.prep.leaves && r.storm.lum > r.none.lum * 0.3, JSON.stringify(r.storm));
  T.check('hail: its points fall, no far lightning', r.hail.pts && r.hail.hail > 0.9 && r.hail.far === false, JSON.stringify(r.hail));
  T.check('snow: no leaves, no hail', r.snow.leaves < 0.02 && r.snow.hail < 0.02, JSON.stringify(r.snow));
  T.check('snow: thin leaves the centre line showing, deeper covers it', r.mid[0] > 0.2 && r.mid[0] < 0.6 && r.mid[1] >= 0.95 && r.mid[2] >= 0.99, JSON.stringify(r.mid));
  T.check('rainbow in light rain: drawn, bright enough to see', !!r.bow && r.bow.a > 0.9 && r.bow.k > 0.5, JSON.stringify(r.bow));
  T.check('after: the light as it was', r.back.dark === 0 && Math.abs(r.back.lum - r.none.lum) < 0.04 && !r.back.hail && !r.back.leaf, JSON.stringify([r.none.lum, r.back.lum, r.back]));
  T.check('no page errors', errors.length === 0, errors.join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
