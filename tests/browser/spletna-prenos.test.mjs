// The race with a friend when a download fails (the lazy scripts, I17, js/leno.js): two pages play the two phones over a PeerJS server of
// the test's own, as in online.test.mjs, but each loads only what the game itself loads (openGame's lazy).
// - the online code (peerjs, js/net.js) does not arrive: the message says the download failed, not that the browser cannot do it; a tap
//   tries again, and once the network is back the same tap opens the room
// - the two phones have loaded different tracks: still the same version of the game, the friend gets into the room
// - the friend's track, then the host's, does not load: both are back in the room at once (not after the host's 45 s), the host told why;
//   with the network back the next start races
// - the friend's track comes late: the host has moved on to another one: that race starts on both and the late file builds no world
//   under it
//   node tests/browser/spletna-prenos.test.mjs
import net from 'node:net';
import { createRequire } from 'node:module';
import { serve, launch, openGame, checker } from './lib.mjs';

const require = createRequire(import.meta.url);
const { PeerServer } = require('peer');
const T = checker('online (a failed download)');
const port = await new Promise((resolve) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolve(p)); }); });
const peerHttp = await new Promise((resolve) => PeerServer({ port, host: '127.0.0.1', path: '/' }, resolve));
const srv = await serve();
const browser = await launch(['--disable-features=WebRtcHideLocalIpsWithMdns']);
const init = { content: `window.__peerOpts = ${JSON.stringify({ host: '127.0.0.1', port, path: '/', secure: false, config: { iceServers: [] } })};` };
const open = (name, car) => openGame(browser, srv.base + '/index.html', { name, car, color: car, quality: 'normal', shadows: 0, camera: 'chase', zoom: 1.2, carV: 2 }, { width: 360, height: 300 }, { init, lazy: true, context: { serviceWorkers: 'block' } });   // (no service worker: its copies would come in place of the cut downloads)
const until = (p, fn, arg, ms = 60000) => p.waitForFunction(fn, arg, { timeout: ms, polling: 100 }).then(h => h.jsonValue());
const act = (p, a) => p.evaluate((a) => window.__game.onAction(a), a);
const err = (p) => p.evaluate(() => document.getElementById('on-err').textContent);
const cut = (p, re) => p.route(re, r => r.abort('internetdisconnected')), back = (p, re) => p.unroute(re);
const LOAD = /Dirke s prijateljem ni bilo mogoče naložiti/, WAIT = 25000;   // (WAIT: well under the 45 s the host gives a silent friend)
try {
  const A = await open('Ana', 0), B = await open('Bor', 2), a = A.page, b = B.page;

  // 1. the online code does not arrive: first neither file, then only peerjs (net.js is there, the browser still not to blame)
  const both = /\/js\/(net|vendor\/peerjs\.min)\.js/, peer = /\/js\/vendor\/peerjs\.min\.js/;
  await cut(a, both); await act(a, 'to-online');
  const e1 = await until(a, () => document.getElementById('on-err').textContent || null, null, WAIT);
  T.check('the online code did not arrive: the message says so', LOAD.test(e1), e1);
  await cut(a, peer); await back(a, both); await act(a, 'net-host');
  await a.waitForFunction(() => typeof Net !== 'undefined', null, { timeout: WAIT }); await a.waitForTimeout(500);
  await act(a, 'net-host'); await a.waitForTimeout(500);
  const e2 = await err(a);
  T.check('only peerjs missing: the same message, no room', LOAD.test(e2) && !(await a.evaluate(() => window.__game.net)), e2);
  await back(a, peer); await act(a, 'net-host');
  const code = await until(a, () => { const n = window.__game.net; return n && n.code && n.code.length === 4 ? n.code : null; });
  T.check('the network back: the same tap opens the room, the message gone', !!code && !(await err(a)), code);

  // 2. the friend, with another track loaded: the same version of the game
  const ids = await a.evaluate(() => [...document.getElementById('on-track').options].map(o => o.value).filter(id => !Core.trackLoaded(id)).slice(0, 3));
  await b.evaluate((id) => Core.loadTrack(id), ids[2]);
  await act(b, 'to-online');
  await b.evaluate((code) => { document.getElementById('on-code').value = code; window.__game.onAction('net-join'); }, code);
  const joined = await until(b, () => { const n = window.__game.net, e = document.getElementById('on-err').textContent; return n && n.open && n.peer && n.synced ? 'in' : e || null; });
  T.check('the friend, with another track loaded, gets into the room', joined === 'in', joined);

  // 3. a track that does not load, on the friend's phone, then on the host's
  const pick = async (id) => { await a.evaluate((id) => { const t = document.getElementById('on-track'); t.value = id; t.dispatchEvent(new Event('change')); }, id); await until(b, (id) => window.__game.net.track === id, id); };
  const free = (p) => until(p, () => { const n = window.__game.net; return n && !n.setup && !n.race ? { toast: document.getElementById('toast').textContent, loading: !document.getElementById('loading').classList.contains('off'), players: n.players.length, go: !document.getElementById('on-go').disabled } : null; }, null, WAIT);
  const file = (id) => new RegExp('/js/tracks/' + id + '\\.js');
  await pick(ids[0]); await cut(b, file(ids[0])); await act(a, 'net-go');
  const fa = await free(a), fb = await free(b);
  T.check("the friend's track did not load: the host told at once, back in the room, both still in it", /Igralcu Bor proge ni bilo mogoče naložiti/.test(fa.toast) && fa.players === 2 && fa.go, JSON.stringify(fa));
  T.check("the friend's track did not load: the friend told too, the loading screen off", /Proge ni bilo mogoče naložiti/.test(fb.toast) && !fb.loading, JSON.stringify(fb));
  await back(b, file(ids[0]));
  await a.waitForFunction(() => document.getElementById('loading').classList.contains('off'), null, { timeout: 120000 });   // (the host's own copy of that track still being built)
  await pick(ids[1]); await cut(a, file(ids[1])); await act(a, 'net-go');
  const ha = await free(a), hb = await free(b);
  T.check("the host's track did not load: told at once, both back in the room", /Proge ni bilo mogoče naložiti/.test(ha.toast) && !ha.loading && ha.go && hb.players === 2, JSON.stringify([ha, hb]));
  await back(a, file(ids[1]));
  await b.waitForFunction(() => document.getElementById('loading').classList.contains('off'), null, { timeout: 120000 });

  // 4. the network back: the next start races on both
  await pick(ids[0]); await act(a, 'net-go');
  const go = await Promise.all([a, b].map(p => until(p, () => { const g = window.__game; return g.race && g.net && g.net.race ? g.race.track.def.id : null; }, null, 120000)));
  T.check('the network back: the next start races on both phones', go.every(id => id === ids[0]), go.join(' / '));

  // 5. the friend's file of another track held back until the host gives up (45 s); the next race, on the track both have, runs when it comes
  const late = await a.evaluate((skip) => [...document.getElementById('on-track').options].map(o => o.value).find(id => !Core.trackLoaded(id) && !skip.includes(id)), ids);
  const room = (p) => until(p, () => { const n = window.__game.net; return n && !n.setup && !n.race && !window.__game.race && n.players.length === 2 && n.players.every(q => q.in); });
  for (const p of [a, b]) await act(p, 'net-room');
  await room(a); await room(b);
  await b.evaluate(() => { const f = Render.buildWorld; window.__built = []; Render.buildWorld = function (t) { window.__built.push(t.def.id); return f.apply(this, arguments); }; });
  let release; const held = new Promise(ok => { release = ok; });
  await b.route(file(late), async (r) => { await held; await r.continue(); });
  await pick(late); await act(a, 'net-go');
  await until(b, () => window.__game.net.setup); await until(b, () => !window.__game.net.setup, null, 90000);
  await a.waitForFunction(() => document.getElementById('loading').classList.contains('off'), null, { timeout: 120000 });
  await pick(ids[0]); await act(a, 'net-go');
  const on = await Promise.all([a, b].map(p => until(p, () => { const g = window.__game; return g.race && g.net && g.net.race ? g.race.track.def.id : null; }, null, 120000)));
  T.check('a file still on its way: the next race starts on both phones all the same', on.every(id => id === ids[0]), on.join(' / '));
  release();
  await until(b, (id) => Core.trackLoaded(id), late); await b.waitForTimeout(8000);   // (its world's files too, and the build a dropped request must not make)
  const end = await b.evaluate(() => ({ built: window.__built, race: window.__game.race && window.__game.race.track.def.id, loading: !document.getElementById('loading').classList.contains('off') }));
  T.check('the late file builds no world under the race', !end.built.length && end.race === ids[0] && !end.loading, late + ' ' + JSON.stringify(end));
  // (the cut requests and nothing else)
  const other = A.errors.concat(B.errors).filter(e => !/ERR_INTERNET_DISCONNECTED/.test(e));
  T.check('no page errors but the cut downloads', !other.length, other.slice(0, 5).join(' | '));
} catch (e) {
  T.check('the test ran to the end', false, String(e && e.message || e).split('\n')[0]);
} finally {
  await browser.close(); await srv.close();
  peerHttp.closeAllConnections(); peerHttp.close();
}
T.done();
process.exit(process.exitCode || 0);   // (the PeerJS server library keeps a timer running)
