// The camera before the start (Render.startCamGo, game.js startCamPick; the user, 13. 12. 2026): a click on the race and at once, with no
// intro, three amber start lights (#h-lights.cd3, the gantry's lamps amber too), one out every 1.0 s, green at 3.0 s. The camera all the
// while the chase view's own line behind the car, only farther and higher: at the first light about 3× the chase view's distance back and
// height, then in, ever slower (ease-out), never nearer than the chase view, the chase view itself at green (no jump), off at the start.
// Landscape and upright. Not in a time trial; from a flying start (an open road) without the lights, the field rolling; where the world films its own intro (the jets: Bathurst) the countdown
// instead of it; the tests' own default (tdgp-nostartcam): off, the 1.3 s intro and five red lights as ever.
// The stored Oddaljenost read back (game.js): never nearer than Blizu (Super blizu, on the preview of #650 for a day: Blizu) nor farther
// than Daleč, never NaN.
//   node tests/browser/startcam.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('camera before the start');
const srv = await serve();
const browser = await launch();
// the countdown, stepped by hand from the race's start (restarted paused): the camera every 0.1 s against the car, the lights, the phases
const run = (page) => page.evaluate(() => {
  const g = window.__game, $ = (id) => document.getElementById(id);
  g.startCamForce(1); g.onAction('restart'); g.pause(); g.sim(1 / 60, true);
  const P = g.race.player, B = [P.x, P.y, P.z], L = $('h-lights');
  const o = { v: g.startCam.v, cls: L.className, shown: [...L.children].filter(i => getComputedStyle(i).display !== 'none').length, shot: $('hud').classList.contains('shot'), ev: [], s: [] };
  const cam = () => { Render.frame(1 / 60, 1, P, 'chase', {}); const c = Render.camera.position; return { p: [c.x - B[0], c.y - B[1], c.z - B[2]], q: Render.camera.quaternion.clone() }; };
  let t = 1 / 60, ph = g.phase, lit = L.querySelectorAll('i.on').length;
  o.ev.push(ph + '@0.0', lit + '@0.0');
  for (let k = 0; k < 60 && g.phase !== 'racing'; k++) {
    for (let n = 0; n < 12; n++) g.sim(1 / 120, true);   // (0.1 s)
    t += 0.1;
    const c = cam(); o.s.push({ t, ph: g.phase, p: c.p, q: c.q });
    if (g.phase !== ph) { o.ev.push(g.phase + '@' + t.toFixed(1)); ph = g.phase; }
    const n = L.querySelectorAll('i.on').length; if (n !== lit) { o.ev.push(n + '@' + t.toFixed(1)); lit = n; }
  }
  const C = cam(), hd = (p) => Math.hypot(p[0], p[2]), ch = hd(C.p), dir = [C.p[0] / ch, C.p[2] / ch];
  const pre = o.s.filter(x => x.ph === 'lights'), last = pre[pre.length - 1], first = pre[0];
  o.chase = { d: +ch.toFixed(2), h: +C.p[1].toFixed(2) };
  o.first = { t: +first.t.toFixed(2), d: +(hd(first.p) / ch).toFixed(2), h: +(first.p[1] / C.p[1]).toFixed(2) };
  o.behind = +Math.min(...pre.map(x => (x.p[0] * dir[0] + x.p[2] * dir[1]) / hd(x.p))).toFixed(4);   // (the start camera's line from the car against the chase view's: 1 the same)
  o.nearer = +Math.min(...pre.map(x => hd(x.p) - ch)).toFixed(3); o.lower = +Math.min(...pre.map(x => x.p[1] - C.p[1])).toFixed(3);
  o.closing = pre.every((x, k) => k === 0 || hd(x.p) <= hd(pre[k - 1].p) + 0.01);
  const st = pre.map((x, k) => k ? hd(pre[k - 1].p) - hd(x.p) : 0);   // (how far each 0.1 s brings it in: ever less)
  o.slowing = st.every((d, k) => k < 2 || d <= st[k - 1] + 0.02);
  o.end = { t: +last.t.toFixed(2), gap: +Math.hypot(last.p[0] - C.p[0], last.p[1] - C.p[1], last.p[2] - C.p[2]).toFixed(3), rot: +last.q.angleTo(C.q).toFixed(4) };
  o.off = { phase: g.phase, v: g.startCam.v, rv: Render.startCam.v, cls: L.className };
  delete o.s; g.resume(); return o;
});
const LIGHTS = /^lights@0\.0 3@0\.0 2@1\.[01] 1@2\.[01] racing@3\.[01] 0@3\.[01]$/;
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html?proga=spa', { quality: 'normal', shadows: 0, camera: 'chase', zoom: 1.1 }, { width: 640, height: 360 }, { seed: 7, startCam: true });
  await page.waitForFunction(() => window.__game.quick && window.__game.quick.done && window.__game.race, null, { timeout: 300000 });
  for (const [tag, vp] of [['landscape', null], ['upright', { width: 360, height: 640 }]]) {
    if (vp) { await page.setViewportSize(vp); await page.waitForTimeout(300); await page.evaluate(() => Render.resize()); }   // (paused: the game's own resize waits for a frame)
    const r = await run(page), lt = r.ev.join(' ');
    T.check(`Spa ${tag}: on, three amber lights at once (cd3, three of the five shown), no TV shot`, r.v === 1 && r.cls.split(' ').includes('cd3') && r.shown === 3 && !r.shot, JSON.stringify({ v: r.v, cls: r.cls, shown: r.shown, shot: r.shot }));
    T.check(`Spa ${tag}: no intro, one light out every 1.0 s, green at 3.0 s`, LIGHTS.test(lt), lt);
    T.check(`Spa ${tag}: at the first light far and high behind the car (about 3× the chase view's ${r.chase.d} m back, ${r.chase.h} m up)`, r.first.d > 2.5 && r.first.h > 2, JSON.stringify(r.first));
    T.check(`Spa ${tag}: all the while on the chase view's line behind the car, never nearer nor lower than it`, r.behind > 0.995 && r.nearer > -0.05 && r.lower > -0.05, JSON.stringify({ behind: r.behind, nearer: r.nearer, lower: r.lower }));
    T.check(`Spa ${tag}: closing in, ever slower`, r.closing && r.slowing, JSON.stringify({ closing: r.closing, slowing: r.slowing }));
    T.check(`Spa ${tag}: the chase view itself at green (no jump), off at the start`, r.end.gap < 0.05 && r.end.rot < 0.002 && r.off.phase === 'racing' && r.off.v === 0 && r.off.rv === 0 && r.off.cls.split(' ').includes('go'), JSON.stringify({ end: r.end, off: r.off }));
  }
  await page.setViewportSize({ width: 640, height: 360 }); await page.waitForTimeout(300); await page.evaluate(() => Render.resize());
  // a restart (Ponovi): the countdown again
  const lamp = await page.evaluate(() => { const g = window.__game; g.startCamForce(1); g.onAction('restart'); g.pause(); const v = g.startCam.v, cls = document.getElementById('h-lights').className; g.resume(); return { v, cls }; });
  T.check('a restart: the countdown again', lamp.v === 1 && lamp.cls.includes('cd3'), JSON.stringify(lamp));
  // Bathurst (its own jets): the countdown instead of the jets' intro
  await startTrack(page, 'bathurst', null);
  const j = await page.evaluate(() => { const g = window.__game; g.startCamForce(1); g.onAction('restart'); g.pause(); g.sim(1 / 60, true); const o = { v: g.startCam.v, phase: g.phase, cls: document.getElementById('h-lights').className, shot: document.getElementById('hud').classList.contains('shot') }; g.resume(); return o; });
  T.check('Bathurst (its own jets): the countdown instead of the jets\' intro', j.v === 1 && j.phase === 'lights' && !j.shot && j.cls.includes('cd3'), JSON.stringify(j));
  // no countdown camera in a time trial
  await startTrack(page, 'rastro', 'tt');
  { const r = await page.evaluate(() => { const g = window.__game; return { v: g.startCam.v, tt: !!g.race.timeTrial, cls: document.getElementById('h-lights').className }; });
    T.check('rastro (tt): no camera before the start, the usual lights', r.v === 0 && !/cd3/.test(r.cls), JSON.stringify(r)); }
  // a flying start (an open road: Ghoufi, the game's default track; the user, 13. 12. 2026, on the preview: »kamera je ves cas isto oddaljena«):
  // no lights, the race under way at once, the camera far and high closing in, ever slower, the chase view itself after 3 s, then off
  await startTrack(page, 'ghoufi', 'race');
  { const r = await page.evaluate(() => {
      const g = window.__game; g.startCamForce(1); g.onAction('restart'); g.pause(); g.sim(1 / 60, true);
      const P = g.race.player, o = { fly: g.race.opts.flying || 0, ph: g.phase, v: g.startCam.v, cls: document.getElementById('h-lights').className, d: [] };
      const hd = () => { Render.frame(1 / 60, 1, P, 'chase', {}); const c = Render.camera.position; return Math.hypot(c.x - P.x, c.z - P.z); };
      for (let k = 0; k < 34; k++) { o.d.push(+hd().toFixed(2)); for (let n = 0; n < 12; n++) g.sim(1 / 120, true); }
      o.end = { v: g.startCam.v, rv: Render.startCam.v }; g.resume(); return o; });
    const d = r.d, st = d.map((x, k) => k ? d[k - 1] - x : 0), chase = d[d.length - 1];
    T.check('Ghoufi (a flying start): the camera on, no lights (no cd3), the race under way', r.fly > 0 && r.ph === 'racing' && r.v === 1 && !/cd3/.test(r.cls), JSON.stringify({ fly: r.fly, ph: r.ph, v: r.v, cls: r.cls }));
    T.check('Ghoufi: far at first (over 2.5× the chase view\'s distance), closing in ever slower, the chase view after 3 s, then off',
      d[0] > 2.5 * chase && st.every((x, k) => k < 2 || x <= st[k - 1] + 0.05) && Math.abs(d[30] - chase) < 1 && r.end.v === 0 && r.end.rv === 0, JSON.stringify({ d: d.filter((_, k) => k % 3 === 0), end: r.end })); }
  T.check('no errors on the page', errors.length === 0, errors.slice(0, 5).join(' | '));
  await page.context().close();
  // the tests' own default (tdgp-nostartcam): no camera before the start, the 1.3 s intro and the five lights as ever
  { const { page, errors } = await openGame(browser, srv.base + '/index.html?proga=spa', { quality: 'normal', shadows: 0, camera: 'chase' }, { width: 640, height: 360 }, { seed: 7 });
    await page.waitForFunction(() => window.__game.quick && window.__game.quick.done && window.__game.race, null, { timeout: 300000 });
    const r = await page.evaluate(() => { const g = window.__game; g.onAction('restart'); g.pause(); const v = g.startCam.v, cls = document.getElementById('h-lights').className; let n = 0; while (g.phase === 'intro' && n < 600) { g.sim(1 / 120, true); n++; } g.resume(); return { v, cls, t: +(n / 120).toFixed(2) }; });
    T.check('the tests\' default: no camera before the start, the lights after the usual 1.3 s', r.v === 0 && !/cd3/.test(r.cls) && r.t >= 1.3 && r.t <= 1.4, JSON.stringify(r));
    T.check('no errors on the page (default)', errors.length === 0, errors.slice(0, 5).join(' | '));
    await page.context().close(); }
  // the stored Oddaljenost read back (game.js): Super blizu (0.8, on the preview of #650 for a day and gone again: the user, 11. 11. 2026,
  // »preblizu«) is Blizu, saved so at once; no number Srednje (never NaN); farther than Daleč Daleč; between the steps as it is (1.2, the
  // tests' own); the row has its three buttons only, the camera's lit (one page loaded once for each: the test's own settings, the zoom
  // from the list, sessionStorage zk its place)
  { const Z = [[0.8, 1.1], ['x', 1.4], [9, 1.7], [1.2, 1.2]];
    const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase' }, { width: 360, height: 640 }, {
      init: () => { const s = JSON.parse(localStorage.getItem('tdgp-settings')); s.zoom = [0.8, 'x', 9, 1.2][+sessionStorage.getItem('zk') || 0]; localStorage.setItem('tdgp-settings', JSON.stringify(s)); } });
    for (const [k, [z, want]] of Z.entries()) {
      if (k) { await page.evaluate((k) => sessionStorage.setItem('zk', k), k); await page.reload({ timeout: 180000 }); await page.waitForFunction(() => window.__game, null, { timeout: 180000 }); }
      const r = await page.evaluate(() => ({ s: __game.S.zoom, cam: Render.cam.userZoom, kept: JSON.parse(localStorage.getItem('tdgp-settings')).zoom,
        row: [...document.querySelectorAll('[data-set="zoom"] button')].map(b => b.dataset.v + (b.classList.contains('sel') ? '*' : '')).join(' ') }));
      const row = ['1.1', '1.4', '1.7'].map(v => v + (+v === want ? '*' : '')).join(' ');
      T.check(`Oddaljenost stored as ${JSON.stringify(z)}: ${want === z ? 'kept' : 'read back as ' + want + ' and saved so'}, the camera's, ${want === 1.2 ? 'no button lit (the tests\' own)' : 'its button lit'}, no Super blizu`,
        r.s === want && r.cam === want && r.kept === want && r.row === row, JSON.stringify(r));
    }
    T.check('no errors on the page (Oddaljenost)', errors.length === 0, errors.slice(0, 5).join(' | '));
    await page.context().close(); }
} finally {
  await browser.close(); await srv.close();
}
T.done();
