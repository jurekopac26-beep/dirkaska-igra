// The vehicles' weight in the settings (Nastavitve → Teža vozil: Običajna / Težja / Veliko težja / Najtežja; js/game.js S.teza, Core TEZA;
// O-7-22):
// - the row under Slog nove fizike, Običajna marked on a fresh profile (in English "Vehicle weight: Normal / Heavier / Much heavier / Heaviest"),
//   in sight and within the panel on a phone on its side (640×360) and upright (360×640)
// - a race with Običajna: no weight option, every car drives its shared model (the mass as in the model)
// - Najtežja picked: saved (teza 3), the next race's cars 1.5x their models' mass, the player's and the rivals'; the race runs without NaN
// - picked during a race: a toast (it applies from the next race), the running race keeps its own
// - a stored value out of range: Običajna
//   node tests/browser/teza.test.mjs
import { serve, launch, openGame, startTrack, simulate, checker } from './lib.mjs';

const T = checker('teza');
const srv = await serve();
const browser = await launch();
const row = (page) => page.evaluate(() => { const s = document.querySelector('#s-settings [data-set="teza"]'), r = s && s.closest('.row'); if (!s) return null;
  const a = s.getBoundingClientRect(), p = document.getElementById('s-settings').getBoundingClientRect();
  return { label: r.querySelector('.rlbl').textContent, btns: [...s.querySelectorAll('button')].map(b => b.dataset.v + ':' + b.textContent + (b.classList.contains('sel') ? '*' : '')).join(','),
    inside: a.left >= p.left - 1 && a.right <= p.right + 1 && a.width > 0 }; });
const settings = async (page) => { for (let k = 0; k < 20; k++) { await page.evaluate(() => window.__game.onAction('to-settings')); await page.waitForTimeout(300);
  if (await page.isVisible('#s-settings [data-set="phys"] [data-v="nova"]')) return; } };
const pick = async (page, v) => { await page.evaluate((v) => { const b = document.querySelector('#s-settings [data-set="teza"] [data-v="' + v + '"]'); b.scrollIntoView({ block: 'center' }); b.click(); }, v); await page.waitForTimeout(200); };
const saved = (page) => page.evaluate(() => { try { return JSON.parse(localStorage.getItem('tdgp-settings') || '{}').teza; } catch (_) { return null; } });
const cars = (page) => page.evaluate(() => { const r = window.__game.race, C = Core; return { teza: r.opts.teza || 0, n: r.cars.length,
  k: [...new Set(r.cars.map(c => +(c.m.mass / C.MODELS.find(m => m.id === c.m.id).mass).toFixed(3)))].join(','), finite: r.cars.every(c => isFinite(c.x + c.z + c.speed + c.h)), moving: r.cars.filter(c => c.speed > 5).length }; });
try {
  for (const vp of [{ width: 640, height: 360 }, { width: 360, height: 640 }]) {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', {}, vp);
    const tag = vp.width + 'x' + vp.height;
    await settings(page);
    const r = await row(page);
    T.check(tag + ': the row Teža vozil with Običajna (marked), Težja, Veliko težja, Najtežja, within the panel', r && r.label === 'Teža vozil' && r.btns === '0:Običajna*,1:Težja,2:Veliko težja,3:Najtežja' && r.inside, JSON.stringify(r));
    if (vp.width === 640) {
      await page.click('#s-settings [data-set="lang"] [data-v="en"]'); await page.waitForTimeout(300);
      const e = await row(page);
      T.check('in English: Vehicle weight with Normal, Heavier, Much heavier, Heaviest', e && e.label === 'Vehicle weight' && e.btns === '0:Normal*,1:Heavier,2:Much heavier,3:Heaviest', JSON.stringify(e));
      await page.click('#s-settings [data-set="lang"] [data-v="sl"]'); await page.waitForTimeout(200);
      await startTrack(page, 'bathurst'); await simulate(page, 20);
      const a = await cars(page);
      T.check('Običajna: the race without a weight, every car its model\'s mass, moving', a.teza === 0 && a.k === '1' && a.finite && a.moving > 0, JSON.stringify(a));
      await settings(page); await pick(page, 3);
      const t = await page.evaluate(() => ({ toast: document.getElementById('toast').textContent, teza: window.__game.race.opts.teza || 0 }));
      T.check('Najtežja picked in a race: a toast, the running race keeps its own; saved', /naslednje dirke/.test(t.toast) && t.teza === 0 && await saved(page) === 3, JSON.stringify(t));
      await startTrack(page, 'bathurst'); await simulate(page, 20);
      const b = await cars(page);
      T.check('the next race: every car (the player\'s and the rivals\') 1.5x its model\'s mass, no NaN, moving', b.teza === 3 && b.k === '1.5' && b.n > 1 && b.finite && b.moving > 0, JSON.stringify(b));
      await settings(page);
      const m = await row(page);
      T.check('the settings again: Najtežja marked', m && /3:Najtežja\*/.test(m.btns), JSON.stringify(m));
    }
    T.check(tag + ': no page errors', errors.length === 0, errors.slice(0, 2).join(' | '));
    await ctx.close();
  }
  {
    const { ctx, page } = await openGame(browser, srv.base + '/index.html', { teza: 7 }, { width: 640, height: 360 });
    await settings(page);
    const r = await row(page);
    T.check('a stored value out of range: Običajna', r && /0:Običajna\*/.test(r.btns), JSON.stringify(r));
    await ctx.close();
  }
} finally {
  await browser.close(); await srv.close();
}
T.done();
