// The championship's standings open at the player's own row: 20 drivers, the player last after two rounds; the row whole in view, on a
// phone on its side and on a computer. The player first: the standings from the top. The final standings of a finished one: from the top
// (the place and the winner stand there).
//   node tests/browser/prvenstvo-vrstica.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('prvenstvo-vrstica');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', name: 'Ana' }, { width: 844, height: 390 });
  // a championship kept with n rounds driven (0: all of them), the player at the end of each or the first
  const open = async (n, last) => {
    await page.evaluate(([n, last]) => { const K = Core.champKeys(19).filter(k => k !== Core.PLAYER_KEY), C = Core.CHAMPS.find(c => c.id === 'legende');
      const ids = C.tracks.filter(id => { const d = Core.TRACKS.find(d => d.id === id); return d && !d.test && !d.pending; });
      localStorage.setItem('tdgp-champ', JSON.stringify({ v: 1, id: C.id, diff: 1, n: 19, rounds: ids.slice(0, n || ids.length).map(track => ({ track, order: last ? K.concat(Core.PLAYER_KEY) : [Core.PLAYER_KEY].concat(K), rain: 0 })) })); }, [n, last]);
    await page.reload(); await page.waitForFunction(() => !!(window.__game && window.__game.screen === 'title'), null, { timeout: 60000 });
    await page.evaluate(() => window.__game.onAction('to-champ')); await page.waitForTimeout(300);
  };
  const look = () => page.evaluate(() => { const w = document.getElementById('ch-body'), a = w.getBoundingClientRect(), rows = [...w.querySelectorAll('tbody tr')], me = rows.findIndex(r => r.classList.contains('me')), b = rows[me] && rows[me].getBoundingClientRect();
    return { place: me + 1, of: rows.length, top: Math.round(w.scrollTop), seen: !!b && b.top >= a.top - 1 && b.bottom <= a.bottom + 1, final: !!w.querySelector('.ch-final') }; });
  for (const [w, h] of [[844, 390], [1366, 768], [390, 844]]) {
    await page.setViewportSize({ width: w, height: h }); await open(2, true);
    const s = await look();
    T.check(`${w}×${h}: the player 20th of 20, the row whole in view`, s.place === 20 && s.of === 20 && s.seen && !s.final, JSON.stringify(s));
  }
  await page.setViewportSize({ width: 1366, height: 768 }); await open(2, false);
  const one = await look();
  T.check('the player first: the standings from the top', one.place === 1 && one.seen && one.top === 0, JSON.stringify(one));
  await open(0, true);
  const fin = await look();
  T.check('a finished championship: the final standings from the top', fin.final && fin.top === 0, JSON.stringify(fin));
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('the test ran to the end', false, String(e && e.message || e).split('\n')[0]);
} finally {
  await browser.close(); await srv.close();
}
T.done();
