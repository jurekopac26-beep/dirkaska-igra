// Vožnja skozi šolo (the simple drive): the first ring's number (the diamond with the metres over it) never over the row »Krogi 0 / 32«
// on top, on a phone on its side as at the start of the drive, on a computer and upright.
//   node tests/browser/sola-obroc.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('sola-obroc');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', line: 0, autoGas: 0 }, { width: 844, height: 390 });
  const act = (a) => page.evaluate((a) => window.__game.onAction(a, document.querySelector('[data-act="' + a + '"]')), a);
  await act('to-school'); await page.waitForTimeout(500); await act('sola-go');
  await page.waitForFunction(() => window.__game.race && window.__game.race.track.def.id === 'sola' && window.__game.phase === 'racing', null, { timeout: 120000 });
  for (const [w, h] of [[844, 390], [667, 375], [1366, 768], [390, 844]]) {
    await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(1200);
    const m = await page.evaluate(() => { const H = Sola.parts.find(p => p.id === 'hud'), k = H.mark; return k && { top: Math.round(k.top), row: Math.round(k.row) }; });
    T.check(`${w}×${h}: the ring's number and its metres under the row`, !!m && m.row > 0 && m.top >= m.row, JSON.stringify(m));
  }
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('the test ran to the end', false, String(e && e.message || e).split('\n')[0]);
} finally {
  await browser.close(); await srv.close();
}
T.done();
