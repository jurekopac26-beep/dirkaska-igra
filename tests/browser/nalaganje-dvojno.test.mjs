// One track loading at a time (ensureTrack in js/game.js): another track and Start while one still loads, or a second Enter on Start, must
// not run two chains of the world's building at once (two worlds in the scene, a race on the wrong one). The later request waits and goes
// on once the running one is over; the running one's race is then not started. After a failure (a step of the building throws, the track's
// data does not arrive) the next request goes through, the same track too: its half-built world is not taken for a loaded one.
//   node tests/browser/nalaganje-dvojno.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('two requests while a track loads');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: 'jezero' });
  await page.waitForFunction(() => window.__game && window.__game.screen, null, { timeout: 180000 });
  // the world's building watched: which were started and ended, how many ran at once; fail: the next one throws in its 3rd step; the races seen
  await page.evaluate(() => {
    const W = window.__w = { log: [], on: 0, max: 0, fail: false, races: [] }, f = Render.buildWorldSteps;
    Render.buildWorldSteps = function (t, ...a) {
      const g = f.call(this, t, ...a), id = t.def.id, bad = W.fail; let n = 0, run = true; W.fail = false;
      const end = (s) => { if (run) { run = false; W.on--; W.log.push(s + ' ' + id); } };
      W.on++; W.max = Math.max(W.max, W.on); W.log.push('start ' + id);
      return { next() { if (bad && ++n === 3) { end('fail'); throw new Error('test: step failed'); }
        let r; try { r = g.next(); } catch (e) { end('threw'); throw e; } if (r.done) end('end'); return r; } };
    };
    let last = null; const see = () => { const r = window.__game.race; if (r && r !== last) { last = r; W.races.push(r.track.def.id); } requestAnimationFrame(see); }; see();
    window.__reset = () => { W.log = []; W.max = W.on; W.races = []; };
    window.__go = (id) => { window.__game.S.track = id; window.__game.onAction('start'); };
  });
  const start = (id) => page.evaluate((id) => window.__go(id), id);
  const title = () => page.evaluate(() => { window.__game.onAction('to-title'); window.__reset(); });
  const building = (n = 1) => page.waitForFunction((n) => window.__w.log.filter(s => /^start/.test(s)).length >= n, n, { timeout: 60000, polling: 20 });
  // (settled: a race on the track, nothing building, the loading screen off; then 1.5 s more, for a second chain's late end)
  const raced = async (id) => {
    const ok = await page.waitForFunction((id) => { const g = window.__game; return g.race && g.race.track.def.id === id && window.__w.races.length && !window.__w.on && document.getElementById('loading').classList.contains('off'); }, id, { timeout: 120000, polling: 100 }).then(() => true, () => false);
    await page.waitForTimeout(1500);
    return page.evaluate((ok) => ({ ok, race: window.__game.race && window.__game.race.track.def.id, off: document.getElementById('loading').classList.contains('off'), max: window.__w.max, log: window.__w.log, races: window.__w.races }), ok);
  };

  // 1. another track and Start while the first one builds: one after the other, one race, on the later track
  await title(); await start('riviera'); await building(); await start('toskana');
  const a = await raced('toskana');
  T.check('another track during the loading: never two worlds built at once, one race, on the later track', a.ok && a.race === 'toskana' && a.off && a.max === 1 && a.races.join() === 'toskana' && a.log.join() === 'start riviera,end riviera,start toskana,end toskana', JSON.stringify(a));
  // 2. Start twice on the same track (a second Enter): built once, one race
  await title(); await start('riviera'); await building(); await start('riviera');
  const b = await raced('riviera');
  T.check('Start twice: the world built once, one race', b.ok && b.off && b.max === 1 && b.races.join() === 'riviera' && b.log.join() === 'start riviera,end riviera', JSON.stringify(b));
  // 3. three requests: the last one wins, the middle one is never built
  await title(); await start('toskana'); await building(); await start('jezero'); await start('riviera');
  const c = await raced('riviera');
  T.check('three requests: the last one raced, the middle one not built', c.ok && c.max === 1 && c.races.join() === 'riviera' && !c.log.some(s => / jezero$/.test(s)), JSON.stringify(c));
  T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));

  // 4. a step throws: the same track started again is built again, to the end, and raced
  errors.length = 0; await title(); await page.evaluate(() => { window.__w.fail = true; }); await start('toskana');
  await page.waitForFunction(() => window.__w.log.some(s => /^fail/.test(s)), null, { timeout: 60000 });
  await start('toskana');
  const d = await raced('toskana');
  T.check('a step failed: the same track again is built anew and raced', d.ok && d.max === 1 && d.races.join() === 'toskana' && d.log.join() === 'start toskana,fail toskana,start toskana,end toskana', JSON.stringify(d));
  // 5. a step throws with a request waiting: the waiting one goes on
  await title(); await page.evaluate(() => { window.__w.fail = true; window.__go('riviera'); window.__go('jezero'); });
  const e = await raced('jezero');
  T.check('a step failed with a request waiting: the waiting one raced', e.ok && e.max === 1 && e.races.join() === 'jezero' && e.log.join() === 'start riviera,fail riviera,start jezero,end jezero', JSON.stringify(e));
  T.check('the two failed steps are the only errors', errors.length === 2 && errors.every(s => /test: step failed/.test(s)), errors.slice(0, 4).join(' | '));

  // 6. the track's own data (NaloziPodatke.nalozi: js/data/hiva.js) held back, another track asked for meanwhile, then it fails: the other one
  // is raced; the data failing with nothing waiting: the loading screen off, and the next Start goes through
  errors.length = 0; await title();
  await page.evaluate(() => { NaloziPodatke.nalozi = () => new Promise((ok, no) => { window.__fail = () => no(new Error('test: no data')); }); });
  await start('hiva'); await start('toskana'); await page.waitForTimeout(300);
  const f0 = await page.evaluate(() => { const n = window.__w.log.length; window.__fail(); return n; });
  const f = await raced('toskana');
  T.check('the data late and failed: the request made meanwhile waited for it and is raced', f0 === 0 && f.ok && f.max === 1 && f.races.join() === 'toskana', JSON.stringify({ f0, ...f }));
  await title(); await start('hiva'); await page.evaluate(() => window.__fail());
  const off = await page.waitForFunction(() => document.getElementById('loading').classList.contains('off'), null, { timeout: 30000 }).then(() => true, () => false);
  await start('riviera');
  const h = await raced('riviera');
  T.check('the data failed: the loading screen off, the next Start goes through', off && h.ok && h.races.join() === 'riviera', JSON.stringify({ off, ...h }));
  T.check('no errors on the page after the failed data', !errors.length, errors.slice(0, 3).join(' | '));
} finally { await browser.close().catch(() => {}); await srv.close(); }
T.done();
