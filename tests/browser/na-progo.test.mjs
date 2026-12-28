// Na progo (the button that puts a stuck car back on the road): at the bottom between the driving buttons, in the lowest fifth of the
// screen, clear of the car in the middle; upright, where there is no room between them, just over them and the wheel; in the police mode
// (the radio and the damage strip at the bottom) in its old place over them. A tap on it puts the car back.
//   node tests/browser/na-progo.test.mjs
import { serve, launch, openGame, startTrack, simulate, checker } from './lib.mjs';

const T = checker('na-progo');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: 'jezero' }, { width: 844, height: 390 });
  await startTrack(page, 'jezero'); await simulate(page, 6);
  // (the car held as stuck, so the game itself shows the button)
  await page.evaluate(() => { window.__hold = setInterval(() => { window.__game.race.player.stuckT = 5; }, 20); });
  await page.waitForFunction(() => !document.getElementById('btn-rescue').classList.contains('off'), null, { timeout: 30000 });
  const at = (cls) => page.evaluate((cls) => { const $ = (id) => document.getElementById(id), touch = $('touch'), was = touch.className; if (cls) touch.classList.add(cls);
    const b = $('btn-rescue').getBoundingClientRect(), hit = [], ids = ['c-left', 'c-right', 'c-brake', 'c-gas', 'c-wheel', 'tilt-ind', 'h-map', 'btn-pause'];
    for (const id of ids) { const e = $(id), r = e && e.getBoundingClientRect(); if (r && r.width && r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top) hit.push(id); }
    touch.className = was; return { top: +(b.top / innerHeight).toFixed(3), bottom: Math.round(innerHeight - b.bottom), mid: Math.round(b.left + b.width / 2 - innerWidth / 2), hit }; }, cls);
  for (const [w, h] of [[844, 390], [667, 375], [1366, 768], [390, 844], [320, 568]]) {
    await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(250);
    const a = await at(), b = await at('m-wheel'), up = h > w;
    T.check(`${w}×${h}: in the middle, ${up ? 'over the driving buttons' : 'at the bottom between them'}, over none of them, the wheel neither`,
      !a.hit.length && !b.hit.length && Math.abs(a.mid) <= 1 && a.bottom >= 8 && (up ? a.top > 0.55 : a.top > 0.8), JSON.stringify({ a, b }));
  }
  await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(200);
  const pol = await page.evaluate(() => { const h = document.getElementById('hud'); h.classList.add('pol'); const r = document.getElementById('btn-rescue').getBoundingClientRect(); h.classList.remove('pol'); return +(r.top / innerHeight).toFixed(3); });
  T.check('the police mode: over the radio and the damage strip, where it was (58 %)', Math.abs(pol - 0.58) < 0.01, String(pol));
  const put = await page.evaluate(() => { clearInterval(window.__hold); const P = window.__game.race.player; P.stuckT = 5; const b = document.getElementById('btn-rescue'); b.classList.remove('off'); const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    e.click(); return { on: e === b, stuck: P.stuckT, off: b.classList.contains('off') }; });
  T.check('a tap on it: the car back on the road, the button gone', put.on && put.off && put.stuck < 1, JSON.stringify(put));
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('the test ran to the end', false, String(e && e.message || e).split('\n')[0]);
} finally {
  await browser.close(); await srv.close();
}
T.done();
