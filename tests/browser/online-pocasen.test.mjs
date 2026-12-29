// The patience of an online race's connection (js/net.js hold) with a slow phone: three browser pages play three phones in a private
// room, the third (Cvet) has the track only 33 s after the setup (the host waits 45 s) and then builds its race for 14 s or more, silent
// all that time (its page does nothing else, as a phone's). The patience must last as long as the host waits, and anew from the start of
// the race: else the others count Cvet as gone. Then the other side of it: a phone that never answers again, from the start of a race or
// already while the track is built, is gone in reasonable time, the others race on; the host leaves and a friend makes the next room.
//   node tests/browser/online-pocasen.test.mjs
// @run 240 s
// @run with ^js/net\.js$
import net from 'node:net';
import { createRequire } from 'node:module';
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const require = createRequire(import.meta.url);
const { PeerServer } = require('peer');
const T = checker('online (a slow phone)');
const port = await new Promise((resolve) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolve(p)); }); });
const peerHttp = await new Promise((resolve) => PeerServer({ port, host: '127.0.0.1', path: '/' }, resolve));
const srv = await serve();
const browser = await launch(['--disable-features=WebRtcHideLocalIpsWithMdns']);
const init = { content: `window.__peerOpts = ${JSON.stringify({ host: '127.0.0.1', port, path: '/', secure: false, config: { iceServers: [] } })};` };
const open = (name, car, color) => openGame(browser, srv.base + '/index.html', { name, car, color, quality: 'retro', shadows: 0, camera: 'chase', zoom: 1.2, carV: 2 }, { width: 320, height: 240 }, { init });
const until = (p, fn, arg, ms = 60000) => p.waitForFunction(fn, arg, { timeout: ms, polling: 250 }).then(h => h.jsonValue());
const BUILD = 33000, RACE = 14000, PAST = 51000;   // ms: the freezes of the slow phone: over the old 30 s, under the host's 45 s; then longer than js/net.js SILENT, and at least till PAST after the setup (over its 45 s, however fast this machine is)
let P = [];
try {
  P = [await open('Ana', 0, 0), await open('Bor', 1, 1), await open('Cvet', 2, 2)];
  const [A, B, C] = P.map(x => x.page);
  // every page notes whose connection it lost, and when its race started; a page with __slow set does nothing for so long at that work
  for (const p of [A, B, C]) await p.evaluate(() => {
    window.__toasts = []; window.__raceT = []; window.__slow = { build: 0, race: 0, past: 0 }; let t0 = 0;
    new MutationObserver(() => window.__toasts.push(document.getElementById('toast').textContent)).observe(document.getElementById('toast'), { childList: true, characterData: true, subtree: true });
    const busy = (till) => { while (performance.now() < till); };
    const bs = Render.buildWorldSteps, ar = Render.attachRace, pc = Render.precompile;
    // (the game builds a track in steps, Render.buildWorldSteps, with precompile() at the end (js/game.js ensureTrack): silent from there till the
    // freeze is over, whatever the real work takes. Counted from the setup (__from), as the host's 45 s are: from the build's start it came
    // on top of the wait for the track's files, 10 s and more on a busy server, and the host's 45 s were over (docs/nestabilni-testi.md, 33);
    // __built: how long after the setup the track was there, the check that the freeze took hold)
    window.__built = [];
    Render.buildWorldSteps = function () { t0 = window.__from || performance.now(); return bs.apply(this, arguments); };
    Render.precompile = function (race) { const v = pc.apply(this, arguments); if (!race) { busy(t0 + window.__slow.build); window.__built.push(t0 ? Math.round((performance.now() - t0) / 100) / 10 : null); } return v; };
    // (attachRace also comes with the way back to the room: a race counts once, by its start time)
    Render.attachRace = function () { const n = window.__game.net; if (n && n.race && n.race.at !== window.__at) { window.__at = n.race.at; window.__raceT.push(performance.now()); busy(Math.max(performance.now() + window.__slow.race, t0 + window.__slow.past)); } return ar.apply(this, arguments); };
    window.__game.autoDrive = true;
  });
  // the fast phones have the room's track before the room, the slow one its first race (elsewhere: it must still build the room's track), one page
  // after another: three pages building, compiling and drawing their first frames at once take a server's cores past the host's 45 s and the 30 s
  // from the start, and then the race measures the machine, not the slow phone (docs/nestabilni-testi.md, 33)
  for (const [p, id] of [[A, 'rastro'], [B, 'rastro'], [C, 'jezero']]) { await startTrack(p, id); await p.evaluate(() => window.__game.onAction('to-title')); await p.evaluate(() => { window.__built.length = 0; }); }
  const cut = (p) => p.evaluate(() => window.__toasts.filter(t => /prekinjena|je odšel|zapustil/.test(t)));
  const join = async (p, code, host, n) => {
    await p.evaluate((code) => { window.__game.onAction('to-online'); document.getElementById('on-code').value = code; window.__game.onAction('net-join'); }, code);
    await until(host, (n) => window.__game.net.players.length === n, n); await until(p, () => { const n = window.__game.net; return !!(n && n.synced); });
  };
  const makeRoom = async (p) => { await p.evaluate(() => { window.__game.onAction('to-online'); window.__game.onAction('net-host'); }); return until(p, () => { const n = window.__game.net; return n && n.code && n.code.length === 4 ? n.code : null; }); };
  const racing = (p, k) => until(p, (k) => window.__raceT.length === k && window.__game.race && window.__game.race.state === 'racing' && window.__game.race.player.dist > 5, k, 120000);

  // 1. a slow phone: 33 s for the track, then 14 s or more for its race
  await join(B, await makeRoom(A), A, 2); await join(C, await A.evaluate(() => window.__game.net.code), A, 3);
  const cid = await C.evaluate(() => window.__game.net.me);
  await A.evaluate(() => { const t = document.getElementById('on-track'); t.value = 'rastro'; t.dispatchEvent(new Event('change')); });
  await C.evaluate(([build, race, past]) => { window.__slow = { build, race, past }; window.__from = performance.now(); }, [BUILD, RACE, PAST]);
  // (the two fast phones, which have the track already, draw nothing till the race: three pages here share one processor and one software
  // graphics card. With the two drawing the room the slow one's real building of the track took 46 s, with them still 21 s (the same load), and
  // the host rightly called the race off after 45 s, on GitHub too (docs/nestabilni-testi.md, 33). The connection does not need the frames)
  for (const p of [A, B]) await p.evaluate(() => { const raf = window.requestAnimationFrame, held = []; window.requestAnimationFrame = (f) => held.push(f);
    let on = false; const t = setInterval(() => { const n = window.__game.net; if (n && n.setup) on = true; else if (on || !n) { clearInterval(t); window.requestAnimationFrame = raf; for (const f of held) raf(f); } }, 50); });
  await A.evaluate(() => { window.__setT = performance.now(); window.__game.onAction('net-go'); });
  const s0 = await until(A, () => { const n = window.__game.net; return window.__raceT.length || n.players.length < 3 || !(n.setup || n.race) ? { s: Math.round((performance.now() - window.__setT) / 1000), players: n.players.length, started: window.__raceT.length } : null; }, null, 60000);
  T.check('a phone that has the track only after 33 s is waited for (the host waits 45 s): the race starts with all three', s0.started === 1 && s0.players === 3 && s0.s >= 31, JSON.stringify(s0.started ? s0 : { ...s0, slow: await C.evaluate(() => ({ built: window.__built, work: Math.round(window.__game.loadMs / 1000) + ' s' })) }));
  if (!s0.started) throw new Error('the first race did not start');
  // (the race starts when all have the track: the fast ones drive off, the slow one stands on the grid)
  await Promise.all([racing(A, 1), racing(B, 1)]);
  // (its first states come only after the freeze, or it is gone)
  const seen = (p) => until(p, (id) => { const g = window.__game, c = g.race && g.race.remotes.find(r => r.netOf.id === id); return c && (c.x === 1e5 || c.dist > 5) ? { off: c.x === 1e5, dist: Math.round(c.dist), players: g.net.players.length, state: g.race.state } : null; }, cid, 90000);
  const s1 = await Promise.all([seen(A), seen(B)]), at = await A.evaluate(() => window.__raceT[0] - window.__setT);
  T.check('a phone silent for 14 s at the start, after 33 s for the track, stays in the race: the others see it drive', s1.every(s => !s.off && s.players === 3 && s.state === 'racing'), JSON.stringify({ start: Math.round(at / 1000) + ' s after the setup', s1 }));
  const c1 = await until(C, () => { const g = window.__game, n = g.net; return !n || !n.open || (g.race && g.race.remotes.every(c => c.dist > 5)) ? { open: !!(n && n.open), others: g.race ? g.race.remotes.map(c => Math.round(c.dist)) : null } : null; }, null, 60000);
  const cuts = await Promise.all([A, B, C].map(cut));
  T.check('the slow phone keeps its line to the host and sees both others drive; nobody is told of a lost connection', c1.open && c1.others.length === 2 && cuts.every(c => !c.length), JSON.stringify({ c1, cuts }));

  const built = await C.evaluate(() => window.__built);
  T.check('(the simulation itself: the slow phone really had its track only 33 s after the setup)', built.length === 1 && built[0] >= BUILD / 1000, JSON.stringify(built));

  // 2. the race again in the same room; this time the third phone is silent for far too long (its line does not close: only silence)
  for (const p of [A, B, C]) await p.evaluate(() => window.__game.onAction('net-room'));
  await until(A, () => !document.getElementById('on-go').disabled, null, 30000);
  await C.evaluate(() => { window.__slow = { build: 0, race: 40000, past: 0 }; });
  await A.evaluate(() => window.__game.onAction('net-go'));
  await Promise.all([racing(A, 2), racing(B, 2)]);
  const early = await A.evaluate((id) => window.__game.race.remotes.find(r => r.netOf.id === id).x === 1e5, cid);
  const gone = await Promise.all([A, B].map(p => until(p, (id) => { const g = window.__game, c = g.race.remotes.find(r => r.netOf.id === id); return c.x === 1e5 ? { s: Math.round((performance.now() - window.__raceT[1]) / 1000), d: g.race.player.dist, players: g.net.players.length, state: g.race.state } : null; }, cid, 90000)));
  T.check('a second race; a phone that does not answer is gone 10 to 40 s after the start, its car off the track, the others told', !early && gone.every(g => g.s >= 10 && g.s <= 40 && g.players === 2) && (await Promise.all([A, B].map(cut))).every(c => c.length > 0), JSON.stringify(gone));
  const on = await Promise.all([A, B].map((p, i) => until(p, (d) => { const g = window.__game; return g.race.player.dist > d + 20 && g.race.remotes.some(c => c.x !== 1e5 && c.dist > 5) ? g.race.state : null; }, gone[i].d, 60000)));
  T.check('the other two were racing all the time and race on together', gone.every(g => g.d > 5 && g.state === 'racing') && on.every(s => s === 'racing'), JSON.stringify(on));

  // 3. back in the room, the third phone joins anew and goes silent for good while the race is prepared: called off, it is gone, the two race
  for (const p of [A, B]) await p.evaluate(() => window.__game.onAction('net-room'));
  await until(C, () => window.__game.net && !window.__game.net.open, null, 60000); await C.evaluate(() => { window.__slow = { build: 0, race: 0, past: 0 }; window.__game.onAction('to-title'); });
  await join(C, await A.evaluate(() => window.__game.net.code), A, 3); await until(A, () => !document.getElementById('on-go').disabled, null, 30000);
  C.evaluate(() => { for (;;); }).catch(() => { });   // (never ends: the page is closed with the browser)
  await A.evaluate(() => { window.__setT = performance.now(); window.__game.onAction('net-go'); });
  const off = await until(A, () => { const n = window.__game.net; return !n.setup && n.players.length === 2 ? { s: Math.round((performance.now() - window.__setT) / 1000), raced: window.__raceT.length } : null; }, null, 90000);
  await until(B, () => { const n = window.__game.net; return !n.setup && n.players.length === 2; }, null, 20000); await until(A, () => !document.getElementById('on-go').disabled, null, 30000);
  await A.evaluate(() => window.__game.onAction('net-go')); await Promise.all([racing(A, 3), racing(B, 3)]);
  T.check('a phone silent for good while the race is prepared is gone 30 to 60 s after the setup, then the other two race', off.raced === 2 && off.s >= 30 && off.s <= 60, JSON.stringify(off));

  // 4. the host leaves: the friend's race goes on alone; the friend makes the next room, the old host joins it, they race
  await A.evaluate(() => window.__game.onAction('to-title'));
  const alone = await until(B, () => { const g = window.__game; return g.race && g.race.remotes.every(c => c.x === 1e5) ? g.race.state : null; }, null, 40000);
  await B.evaluate(() => window.__game.onAction('to-title'));
  await join(A, await makeRoom(B), B, 2);
  await until(B, () => !document.getElementById('on-go').disabled, null, 30000);
  await B.evaluate(() => window.__game.onAction('net-go'));
  await Promise.all([racing(A, 4), racing(B, 4)]);
  const s3 = await Promise.all([A, B].map(p => until(p, () => { const g = window.__game; return g.race.remotes.length === 1 && g.race.remotes[0].dist > 5 ? { role: g.net.role, open: g.net.open } : null; }, null, 60000)));
  T.check('the host leaves: the friend races on alone, then makes the next room and races there with the old host', alone === 'racing' && s3[0].role === 'guest' && s3[1].role === 'host' && s3.every(s => s.open), JSON.stringify({ alone, s3 }));

  T.check('no page errors', P.every(x => !x.errors.length), P.flatMap(x => x.errors).slice(0, 5).join(' | '));
} catch (e) {
  T.check('the test ran to the end', false, String(e && e.message || e).split('\n')[0]);
  console.log('page errors: ' + (P.flatMap(x => x.errors).slice(0, 5).join(' | ') || 'none'));
} finally {
  await browser.close(); await srv.close();
  peerHttp.closeAllConnections(); peerHttp.close();
}
T.done();
process.exit(process.exitCode || 0);   // (the PeerJS server library keeps a timer running)
