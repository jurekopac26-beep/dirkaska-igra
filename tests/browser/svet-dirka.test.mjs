// Only a time trial goes to the world leaderboard (js/svet.js, js/game.js svSend), an ordinary race never: driven to the finish by the game's
// own autopilot, the player joined, the server the test's own (https://svet.test, Playwright's routes; as in svet.test.mjs).
//  1. Pikes Peak as a race (def.modes: its other way), with two rivals and alone (Opponents 0: a run as the time trial's, but a race): over the
//     finish nothing posted, nothing waiting, no world line; the race's record kept under its own key, not the time trial's.
//  2. a circuit (Spa): a race with a new best lap: nothing posted, nothing waiting.
//  3. the same Pikes Peak as a time trial: posted once, with the time trial's key (so that the silence above is not the test's own).
//   node tests/browser/svet-dirka.test.mjs
// @run 200 s
// @run with ^js/(game|svet|vnos|lestvica)\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('svetovna lestvica · dirka');
const srv = await serve();
const browser = await launch();
const URL0 = 'https://svet.test', J = JSON.stringify;
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS' };
const errs = [];

// a race driven to its results on a page of its own: what the server got (oddaja), what waits, the race
async function drive(set, id, way) {
  const posts = [];
  const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', Object.assign({ name: 'Lisica', track: id, damage: 0 }, set), { width: 640, height: 360 }, { context: { serviceWorkers: 'block' } });
  try {
    await page.route(URL0 + '/**', (rt) => {
      const rq = rt.request(), p = new URL(rq.url()).pathname.replace('/v1/', ''), send = (status, o) => rt.fulfill({ status, contentType: 'application/json', headers: CORS, body: J(o) });
      if (rq.method() === 'OPTIONS') return rt.fulfill({ status: 204, headers: CORS });
      if (rq.method() === 'GET') return send(404, { ok: false, napaka: 'ni-casa' });
      const b = rq.postDataBuffer() || Buffer.alloc(0), nl = b.indexOf(10);
      posts.push([p, JSON.parse(b.subarray(0, nl < 0 ? b.length : nl).toString('utf8'))]);
      return send(200, p === 'vzdevek' ? { ok: true, ime: 'Lisica', id: 'LisicaAbc123', skrit: false } : { ok: true, st: 1 });
    });
    await page.evaluate((u) => { Svet.CFG.url = u; Svet.join(); Svet.nick('Lisica'); }, URL0);
    await page.waitForFunction(() => Svet.state().id === 'LisicaAbc123', null, { timeout: 15000 });
    await startTrack(page, id, way);
    const r = await page.evaluate(async () => {
      const g = window.__game, R = g.race;
      for (let i = 0; i < 1500 && g.phase !== 'done'; i++) { g.sim(1, true); if (!R.player.finished && (R.player.stuckT > 3 || R.player.wrongT > 3)) R.rescue(R.player); if (i % 10 === 0) await new Promise(q => setTimeout(q, 0)); }
      await new Promise(q => setTimeout(q, 1500));
      const rec = JSON.parse(localStorage.getItem('tdgp-records') || '{}').tracks || {}, P = R.player;
      return { phase: g.phase, tt: !!R.timeTrial, cars: R.cars.length, t: P.finishTime, laps: P.lapTimes.length, key: g.svet.key(R.track.def.id), on: g.svet.on, sv: g.svet.race, line: g.svet.res(), q: Svet.queue().length,
        rec: Object.fromEntries(Object.entries(rec).map(([k, v]) => [k, { bestTime: v.bestTime, bestLap: v.bestLap }])) };
    });
    return Object.assign(r, { posts: posts.filter(x => x[0] === 'oddaja').map(x => x[1]) });
  } finally { errs.push(...errors.filter(e => !/svet\.test|status of 404/.test(e))); await ctx.close(); }
}
const silent = (r) => r.phase === 'done' && r.on && !r.tt && r.t > 0 && !r.posts.length && r.q === 0 && !r.sv && !r.line;

try {
  for (const [rivals, how] of [[2, 'with two rivals'], [0, 'alone (Opponents 0)']]) {
    const r = await drive({ rivals }, 'pikes', 'race');
    T.check(`Pikes Peak as a race ${how}, to the finish, the player joined: nothing posted, nothing waiting, no world line`, silent(r) && r.cars === rivals + 1, J(r));
    T.check('… the time trial\'s record untouched by it', !(r.rec[r.key] && (r.rec[r.key].bestTime || r.rec[r.key].bestLap)), J({ key: r.key, rec: r.rec }));
  }
  const s = await drive({ rivals: 2, laps: 1 }, 'spa');
  T.check('Spa, a race with a new best lap: nothing posted, nothing waiting, no world line', silent(s) && s.cars === 3 && Object.values(s.rec).some(v => v.bestLap > 0), J(s));
  const t = await drive({}, 'pikes', 'tt');
  T.check('Pikes Peak as a time trial: posted once, with the time trial\'s key and the finish time, nothing waiting', t.phase === 'done' && t.tt && t.posts.length === 1 && t.posts[0].kljuc === t.key && Math.abs(t.posts[0].t - t.t * 1000) <= 1 && t.q === 0, J(t));
  T.check('no errors in the page', !errs.length, errs.slice(0, 3).join(' | '));
} catch (e) {
  T.check('the test ran to the end', false, e && e.stack || String(e));
} finally {
  await browser.close(); await srv.close();
}
T.done();
