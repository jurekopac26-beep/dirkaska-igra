// Šola vožnje · the drive to the finish with the game's own vehicles, in the browser at a phone's 412×800: every part's world is built (no
// console error), the copies of the vehicles are as long and wide as js/sola/vozila.js says, and a careful driver drives from the first
// ring to the last one on the right-hand side of the road: all the rings, the town's traffic comes the other way and never stops the
// player, the row »Krogi« overlaps nothing, the draw calls and vertices stay within a phone's limits, and the last ring ends the school.
//   node tests/browser/sola-vozila.test.mjs   (SHOTS=<folder>: pictures of the drive; HITRO=0.7: a slower driver meets the traffic elsewhere)
// @run 150 s
// @run with ^js/sola(\.js$|/[^/]+\.js$)|^css/sola\.css$|^js/tracks/sola\.js$|^js/world-sola\.js$|^js/core\.js$
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('sola-vozila (browser)');
const SHOTS = process.env.SHOTS || '', HITRO = +process.env.HITRO || 1;
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: 'jezero', line: 0, autoGas: 0 }, { width: 412, height: 800 }, SHOTS ? { context: { deviceScaleFactor: 2 } } : {});
  await page.evaluate(() => window.__game.onAction('to-school'));
  await page.evaluate(() => window.__game.onAction('sola-go', document.querySelector('[data-act="sola-go"]')));
  await page.waitForFunction(() => { const g = window.__game; return g.race && g.race.track.def.id === 'sola' && ['intro', 'lights', 'racing'].includes(g.phase); }, null, { timeout: 90000 });

  // 1. the worlds and the vehicles in them
  const w = await page.evaluate(() => { const n = {}; Render.scene.traverse(o => { if (o.isMesh) for (const k of ['sola-park-cars', 'sola-park-static', 'mesto-avti', 'sola-promet']) if (o.name.startsWith(k)) n[k] = (n[k] || 0) + 1; }); return n; });
  T.check('the parked vehicles of the lot and the town and the 8 of the traffic are in the scene', w['sola-park-static'] === 1 && w['sola-park-cars'] > 3 && w['mesto-avti'] > 3 && w['sola-promet'] === 8, JSON.stringify(w));
  const g = await page.evaluate(() => { const V = SolaVozila, bad = [], dark = []; let n = 0, most = 0;
    for (const id of Object.keys(V.MERE)) { const G = V.geo(id), b = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity]; n++; most = Math.max(most, G.n);
      for (let i = 0; i < G.p.length; i += 3) for (let k = 0; k < 3; k++) { b[k * 2] = Math.min(b[k * 2], G.p[i + k]); b[k * 2 + 1] = Math.max(b[k * 2 + 1], G.p[i + k]); }
      const l = b[1] - b[0], h = b[3] - b[2], wd = 2 * Math.max(-b[4], b[5]), [L, W] = V.MERE[id];
      if (!(G.i.length > 300) || Math.abs(l - L) > 0.45 || wd - W > (W > 2.35 ? 0.6 : 0.45) || W - wd > 0.45 || b[2] < -0.12 || b[2] > 0.15 || h < 0.7) bad.push(id + ' ' + [l, wd, h, b[2]].map(x => x.toFixed(2)) + ' said ' + L + '×' + W);
      if (G.w.reduce((a, x) => a + (x > 0.35 ? 1 : 0), 0) < 12) dark.push(id + ' ' + G.w.reduce((a, x) => a + (x > 0.35 ? 1 : 0), 0)); }
    return { n, bad, dark, most }; });
  T.check('the vehicles\' copies: as long and as wide as said (within 0.45 m; a truck\'s mirrors stand out 0.3 m a side), on the ground', g.bad.length === 0, g.n + ' vehicles, at most ' + g.most + ' points; ' + g.bad.join(' | '));
  T.check('every copy has paint to take its own colour', g.dark.length === 0, g.dark.join());

  // 2. the drive: for the lit ring when it is near, else along the middle of the right-hand lane, ~45 km/h on the straights
  await page.evaluate((hitro) => {
    const clamp = (v) => Math.max(-1, Math.min(1, v)), o = window.__sv = { t: 0, still: 0, calls: 0, verts: 0, at: [0, 0], near: 99, rings: 0, moving: 0 };
    window.__svHitro = hitro;
    window.__svRun = (sec) => { const g = window.__game, V = SolaVodenje;
      for (let i = 0; i < sec * 10 && g.race && g.phase !== 'done' && !document.getElementById('sola-izid'); i++) {
        const P = g.race.player, T = g.race.track, s = V.s(), r = V.cilj(), v = P.speed; let tx, tz;
        const j = (d) => Math.min(T.N - 1, Math.max(0, Math.round((s + d) / T.ds)));
        if (r && r.s - s < 16 && r.s - s > -6) { tx = r.x; tz = r.z; } else { const a = j(Math.max(7, v * 0.9)); tx = T.px[a]; tz = T.pz[a]; }
        const e = Math.atan2(tz - P.z, tx - P.x) - P.h, turn = Math.abs(Math.atan2(Math.sin(e), Math.cos(e)));
        const a = Math.atan2(T.pz[j(26)] - T.pz[j(14)], T.px[j(26)] - T.px[j(14)]) - Math.atan2(T.pz[j(6)] - T.pz[j(-4)], T.px[j(6)] - T.px[j(-4)]), bend = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
        const want = turn > 0.35 || bend > 0.5 ? 6 : bend > 0.2 ? 9 : s < 345 ? 8 : 15 * window.__svHitro, grid = g.phase !== 'racing';
        g.sim(0.1, false, clamp(2 * Math.atan2(Math.sin(e), Math.cos(e))), grid ? 0 : v < want ? 0.7 : 0, v > want + 1.5 ? 0.6 : 0); o.t += 0.1;
        if (!grid) { o.still = v < 0.5 ? o.still + 0.1 : 0; o.worst = Math.max(o.worst || 0, o.t > 9 ? o.still : 0); }
        const M = Sola.ctx.parts.vozila.promet ? Sola.ctx.parts.vozila.promet() : []; for (const t of M) o.near = Math.min(o.near, Math.hypot(t.x - P.x, t.z - P.z));
      }
      const g2 = window.__game, h = document.querySelector('#sola-hud .sola-vrsta-n'); if (h) o.txt = h.textContent;
      return Object.assign({ s: +SolaVodenje.s().toFixed(1), v: +(g2.race ? g2.race.player.speed : 0).toFixed(1), phase: g2.phase, end: !!document.getElementById('sola-izid') }, o); };
  }, HITRO);
  await page.evaluate(() => Sola.info());
  let R = null, k = 0, box = null; const max = { calls: 0, verts: 0 };
  for (let i = 0; i < 260; i++) {
    R = await page.evaluate(() => window.__svRun(1.2)); await page.waitForTimeout(50);
    const f = await page.evaluate(() => Sola.info()); for (const q of ['calls', 'verts']) if (f[q] > max[q]) { max[q] = f[q]; max[q + 'At'] = R.s; }
    if (SHOTS && !R.end && (R.s < 330 || R.s > 1130 ? i % 3 === 0 : i % 9 === 0)) await page.screenshot({ path: SHOTS + '/v' + String(k++).padStart(3, '0') + '-s' + Math.round(R.s) + '.png' });
    if (!box && R.s > 100) box = await page.evaluate(() => { const r = (q) => { const e = document.querySelector(q); if (!e || getComputedStyle(e).display === 'none' || getComputedStyle(e).visibility === 'hidden') return null; const b = e.getBoundingClientRect(); return b.width && b.height ? [b.left, b.top, b.right, b.bottom].map(Math.round) : null; };
      const a = r('#sola-hud .sola-vrsta'), o = {}; for (const q of ['#h-spd', '#h-row2', '#h-times', '#h-tower', '#h-map', '#btn-pause', '#btn-cam', '#c-left', '#c-right', '#c-brake', '#c-gas']) { const b = r(q); if (a && b && a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1) o[q] = b; }
      return { a, over: o, inside: !!a && a[0] >= 0 && a[2] <= innerWidth && a[1] >= 0, others: ['.sola-task', '.sola-race', '.sola-map', '.sola-chips'].filter(q => r('#sola-hud ' + q)) }; });
    if (R.end || R.worst > 12) break;
  }
  const n = await page.evaluate(() => { const v = Sola.ctx && Sola.ctx.state.vodenje, z = document.getElementById('sola-izid'); return { row: (document.querySelector('#sola-hud .sola-vrsta-n') || {}).textContent, krog: v && v.krog, krogov: v && v.krogov, len: window.__game.race.track.len, h: z && z.querySelector('h2').textContent, sum: z && z.querySelector('.sola-sum').textContent, btns: z ? z.querySelectorAll('button').length : 0 }; });
  T.check('the drive ends with the last ring, at the very end of the path (its last 12 m)', R.end && R.s > n.len - 12, JSON.stringify(R));
  T.check('the results: »Šola opravljena!«, 32 / 32 rings, two buttons; the row on top says 32 / 32 too', n.row === 'Krogi 32 / 32' && n.h === 'Šola opravljena!' && /^32 \/ 32$/.test(n.sum || '') && n.btns === 2, JSON.stringify(n));
  T.check('the player was never held up (no standing longer than 3 s) and met the traffic', R.worst < 3 && R.near < 6, 'stood ' + (R.worst || 0).toFixed(1) + ' s at most, the nearest vehicle ' + R.near.toFixed(1) + ' m');
  T.check('the row »Krogi« is all there is on top, inside the screen, over none of the game\'s buttons and numbers', !!box && box.inside && !Object.keys(box.over).length && !box.others.length, JSON.stringify(box));
  T.check('a phone\'s limits: at most 300 draw calls and 900 thousand vertices', max.calls > 0 && max.calls <= 300 && max.verts <= 900000, JSON.stringify(max));
  if (SHOTS) { await page.waitForTimeout(400); await page.screenshot({ path: SHOTS + '/konec.png' }); }
  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
