// A changing day's weather (docs/vreme-med-dirko.md) in the game: the choice »Changing« gives a track with its own day (def.vremeUrnik) its
// schedule and any other track one change; a race with a shower (Red Bull Ring): the replay so far (Posnetek do sem) shows the weather at its
// own time (rpWx: dry before the shower, wet in it) and gives the race its own back when it ends (rpWxBack). A whole day: vreme-dan.test.mjs.
//   node tests/browser/vreme-posnetek.test.mjs
// @run 40 s
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('a changing day: the choice and the replay');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: 'rbring', weather: 'change', damage: 0 }, { width: 640, height: 360 });
  const act = (a) => page.evaluate((a) => window.__game.onAction(a), a);
  await act('to-track'); await page.waitForTimeout(300);

  // 1. the choice »Changing« (S.weather 'change'): a track with its own day (def.vremeUrnik, js/vreme-urnik.js) gets its schedule, the same on
  // every run, the rain in it as a list of points for the simulation; any other track one change as before; another choice (random too) none
  const M = await page.evaluate(() => { const g = window.__game, w0 = g.S.weather, out = { plan: [], def: [], one: 0, odd: [], rnd: 0, same: true };
    try { for (const d of Core.TRACKS) {
      if (Array.isArray(d.vremeUrnik)) out.def.push(d.id);
      g.S.weather = 'change'; const W = g.weatherOf(d), x = W.wx;
      if (W.urnik) { out.plan.push(d.id); if (!Array.isArray(x) || W.rain || x.length && x[x.length - 1].to !== 0 || JSON.stringify(W) !== JSON.stringify(g.weatherOf(d))) out.same = false; }
      else if (x && !Array.isArray(x) && x.at > 0) out.one++; else if (!d.timeTrial) out.odd.push(d.id);
      for (const w of ['random', 'dry', 'rain']) { g.S.weather = w; const q = g.weatherOf(d); if (q.wx || q.urnik) out.rnd++; } } } finally { g.S.weather = w0; }
    return out; });
  T.check('»Changing«: a day on its own schedule on every track that has one, one change elsewhere, none at another choice',
    ['hakone', 'nring', 'livorno', 'caracoles', 'tatev', 'pikes'].every(i => M.plan.includes(i)) && M.plan.join() === M.def.join() && M.same && M.one > 0 && M.odd.length === 0 && M.rnd === 0, JSON.stringify(M));

  // 2. a race with a shower from 5 s: the replay so far at 2 s dry, at 30 s wet; its end gives the race its weather back
  await page.evaluate(() => { window.__game.wxNext = { rain: 0, wx: [{ at: 5, dur: 10, to: 0.6 }, { at: 40, dur: 10, to: 0 }] }; });
  await startTrack(page, 'rbring');
  const sim = (t) => page.evaluate((t) => { const g = window.__game; g.pause(); g.sim(t, true); }, t);
  for (let k = 0; k < 40; k++) { const r = await page.evaluate(() => { const R = window.__game.race; return R.state === 'racing' ? R.time : -1; }); if (r >= 35) break; await sim(3); }
  const wx = () => page.evaluate(() => { const r = window.__game.race; return { t: r.time, rain: r.rain, water: r.wst.water, line: r.wst.line, rp: !!window.__game.replay }; });
  const w0 = await wx();
  const hw = await page.evaluate(async () => { const r = await Napake.rrp.pisi(); return r ? (await Napake.rrp.beri(r.blob)).H.wx : null; });
  T.check('the file\'s header: the weather at the start and the shower (suho,ploha), not the rain at its end', /^suho,ploha(,|$)/.test(hw || ''), String(hw));
  await act('rp-here'); await page.waitForTimeout(300);
  const at = async (t) => { await page.evaluate((t) => window.__game.rpSeek(t), t); await page.waitForFunction(() => { const P = window.__game.replay; return P && P.tl === P.t; }, null, { timeout: 60000 }); return wx(); };   // (once the replay has drawn a frame at t, tl: a slow machine needs more than a fixed wait)
  const a = await at(2), b = await at(30);
  await act('rp-exit'); await page.waitForTimeout(300);
  const w1 = await wx();
  T.check('the replay so far: dry before the shower, wet in it (rpWx)', a.rp && a.rain === 0 && a.water === 0 && b.rain > 0.5 && b.water > 0.1, JSON.stringify({ w0, a, b }));
  T.check('the replay\'s end: the race\'s own weather back (rpWxBack)', !w1.rp && w1.rain === w0.rain && w1.water === w0.water && w1.line === w0.line, JSON.stringify({ w0, w1 }));
  T.check('no errors on the page', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally {
  await browser.close(); srv.close();
}
T.done();
