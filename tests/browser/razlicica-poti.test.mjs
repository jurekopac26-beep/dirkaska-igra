// The free edition (js/menu-data.js MENU.PROSTE): the ways into a race from outside the menu. A friend's challenge on a paid track is shown
// but not driven, one on a free track starts; a room over the internet offers a free host only the free tracks (a paid one chosen before
// is not kept), and a free guest is told why when a full host starts a paid track, the host's room not left hanging; a free track starts for both
// Run: node tests/browser/razlicica-poti.test.mjs
// @run 120 s
// @run with ^js/(menu-data|net)\.js$
import { createRequire } from 'module';
import { serve, launch, openGame, checker } from './lib.mjs';
const { PeerServer } = createRequire(import.meta.url)('peer');

const T = checker('razlicica-poti');
const PLACANA = 'silkeborg', PROSTA = 'zurich', WHY = 'Ta proga je samo v polni različici.';
const srv = await serve(), port = 9000 + Math.floor(Math.random() * 900);
const peer = await new Promise((res) => PeerServer({ port, host: '127.0.0.1', path: '/' }, res));
const browser = await launch();
const open = (raz, more) => openGame(browser, srv.base + '/index.html', Object.assign({ quality: 'low', shadows: 0 }, more), { width: 360, height: 640 }, { init: { content:
  `localStorage.setItem('rra-razlicica', '${raz}'); window.__peerOpts = ${JSON.stringify({ host: '127.0.0.1', port, path: '/', secure: false, config: { iceServers: [] } })};` } });
const act = (x, a) => x.page.evaluate((a) => window.__game.onAction(a), a);
const until = (x, f, arg, ms = 30000) => x.page.waitForFunction(f, arg, { timeout: ms, polling: 100 }).then(() => true, () => false);
const see = (x) => x.page.evaluate(() => { const g = window.__game, t = document.getElementById('toast'); return { screen: g.screen, race: g.race ? g.race.track.def.id : '', chal: !!(g.race && g.race.chal), net: g.net ? { role: g.net.role, track: g.net.track, setup: !!g.net.setup, race: !!g.net.race, n: (g.net.players || []).length } : null, toast: t ? t.textContent : '' }; });
try {
  // 1. a challenge
  const A = await open('free', { name: 'Ana', track: PLACANA });
  const izziv = async (track) => {
    await A.page.evaluate((track) => { localStorage.setItem('tdgp-chal', JSON.stringify({ app: 'apex-racing', kind: 'challenge', v: 1, name: 'Bor', track, time: 95.5, lap: 1, car: Core.MODELS[0].id, color: 0, cond: { rain: 0, tod: 'day', season: 'summer' } })); }, track);
    await A.page.reload(); await until(A, () => window.__game && window.__game.screen === 'title', null, 90000);
    await act(A, 'to-chal'); await until(A, () => window.__game.screen === 'chal');
    const card = await A.page.evaluate(() => document.getElementById('chal-card').textContent);
    await act(A, 'chal-go'); return card;
  };
  const card = await izziv(PLACANA); await A.page.waitForTimeout(2500);
  let o = await see(A);
  T.check('a challenge on a paid track: its card is shown, the run does not start, the reason said', card.length > 20 && o.screen === 'chal' && !o.chal && o.toast === WHY, JSON.stringify(o));
  await izziv(PROSTA);
  const go = await until(A, (id) => window.__game.race && window.__game.race.chal && window.__game.race.track.def.id === id, PROSTA, 90000);
  T.check('a challenge on a free track starts', go, JSON.stringify(await see(A)));

  // 2. a free host, a paid track chosen before (openGame writes the settings, PLACANA in them, at every load)
  await A.page.reload(); await until(A, () => window.__game && window.__game.screen === 'title', null, 90000);
  await act(A, 'to-online'); await act(A, 'net-host');
  await until(A, () => window.__game.net && window.__game.net.code);
  const h = await A.page.evaluate(() => ({ list: [...document.getElementById('on-track').options].map(x => x.value), shown: document.getElementById('on-track').value, track: window.__game.net.track, free: Core.TRACKS.filter(d => !d.hidden && !d.timeTrial && MENU.vRazlicici(d)).map(d => d.id) }));
  T.check('a free host: exactly the free tracks that race to choose from (Pikes Peak and Tapini only against the clock), the room on one of them', h.list.length === 6 && h.list.slice().sort().join() === h.free.slice().sort().join() && h.free.includes(h.track) && h.shown === h.track, JSON.stringify(h));
  await A.page.evaluate(() => { window.__game.onAction('net-leave'); });

  // 3. a full host, a free guest
  const B = await open('full', { name: 'Bor', track: PLACANA });
  // (the order of the choice: the free tracks first, then the others, each part as in Core.TRACKS: the user, 31. 12. 2026)
  await act(B, 'to-online'); await act(B, 'net-host'); await until(B, () => window.__game.net && window.__game.net.code);
  const hB = await B.page.evaluate(() => { const list = [...document.getElementById('on-track').options].map(x => x.value), P = MENU.PROSTE, L = Core.TRACKS.map(d => d.id).filter(id => list.includes(id)); return { list, want: L.filter(id => P.includes(id)).concat(L.filter(id => !P.includes(id))), n: L.filter(id => P.includes(id)).length, shown: document.getElementById('on-track').value }; });
  T.check('a full host: the free tracks first to choose from, then the others; the room on the track chosen before', hB.n === 6 && hB.list.length > 40 && hB.list.join() === hB.want.join() && hB.shown === PLACANA, JSON.stringify(hB));
  await B.page.evaluate(() => { window.__game.onAction('net-leave'); });
  const room = async (track) => {
    await act(B, 'to-online'); await act(B, 'net-host'); await until(B, () => window.__game.net && window.__game.net.code);
    const code = await B.page.evaluate(() => window.__game.net.code);
    await act(A, 'to-online'); await A.page.evaluate((c) => { document.getElementById('on-code').value = c; window.__game.onAction('net-join'); }, code);
    const two = await until(B, () => window.__game.net && window.__game.net.players.length === 2);
    await B.page.evaluate((id) => { const t = document.getElementById('on-track'); t.value = id; t.dispatchEvent(new Event('change')); }, track);
    await until(A, (id) => window.__game.net && window.__game.net.track === id, track);
    const seen = await see(A); await act(B, 'net-go'); return { two, seen };
  };
  const r1 = await room(PLACANA);
  const out = await until(A, () => !window.__game.net, null, 20000); const a1 = await see(A);
  T.check('a paid track started by a full host: the free guest does not race and is told why', r1.two && r1.seen.net.track === PLACANA && out && !(a1.race === PLACANA) && a1.toast === WHY, JSON.stringify([r1, a1]));
  const back = await until(B, () => window.__game.net && !window.__game.net.setup && !window.__game.net.race && window.__game.net.players.length === 1, null, 20000);
  T.check('the host\'s room goes on without the guest, nothing left waiting', back, JSON.stringify(await see(B)));
  await act(B, 'net-leave');
  const r2 = await room(PROSTA), race = (id) => window.__game.net && window.__game.net.race && window.__game.race && window.__game.race.track.def.id === id;
  const both = await Promise.all([until(A, race, PROSTA, 90000), until(B, race, PROSTA, 90000)]);
  T.check('a free track started by the same host: both race', r2.two && both[0] && both[1], JSON.stringify([await see(A), await see(B)]));
  const errs = [...A.errors, ...B.errors];
  T.check('no page errors', !errs.length, errs.slice(0, 5).join(' | '));
} catch (e) { T.check('the run', false, String(e && e.stack || e)); }
finally { await browser.close(); await srv.close(); peer.closeAllConnections(); peer.close(); }
T.done();
process.exit(process.exitCode || 0);   // (the PeerJS server library keeps a timer running)
