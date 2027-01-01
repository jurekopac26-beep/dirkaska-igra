// A knock between two phones in a race over the internet (Trki C, c11): three browser pages play three phones in a private room, the
// host's Trki »Realistična« holds for the race on every page. Nobody drives (the cars stand on the grid); then a friend's car goes back along the straight, away from the others, and the other friend's is put
// behind the other friend's and sent into it, and the host's car into a friend's. The phone that decides the touch sends the other its
// share as a message `hit` (between two friends through the host), the other takes it once and answers `hok`: the car that stood rolls
// on its own page, the race goes on on every page.
//   node tests/browser/online-trk.test.mjs
import net from 'node:net';
import { createRequire } from 'node:module';
import { serve, launch, openGame, checker, PROGA } from './lib.mjs';

const require = createRequire(import.meta.url);
const { PeerServer } = require('peer');
const T = checker('online (a knock between two phones)');
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const port = await new Promise((resolve) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolve(p)); }); });
const peerHttp = await new Promise((resolve) => PeerServer({ port, host: '127.0.0.1', path: '/' }, resolve));
const srv = await serve();
const browser = await launch(['--disable-features=WebRtcHideLocalIpsWithMdns']);
const init = { content: `window.__peerOpts = ${JSON.stringify({ host: '127.0.0.1', port, path: '/', secure: false, config: { iceServers: [] } })};` };
const settings = { quality: 'retro', shadows: 0, camera: 'chase', zoom: 1.2, carV: 2, crV: 5 };
const open = (name, car, color) => openGame(browser, srv.base + '/index.html', Object.assign({ name, car, color }, settings), { width: 320, height: 240 }, { init });
const until = (p, fn, arg, ms = 60000) => p.waitForFunction(fn, arg, { timeout: ms, polling: 250 }).then(h => h.jsonValue());
let P = [];
try {
  P = [await open('Ana', 0, 0), await open('Bor', 1, 1), await open('Cvet', 0, 2)];
  const [A, B, C] = P, pages = P.map(x => x.page);
  // (each page counts its own messages of the knocks: sent, acknowledged, taken, turned away)
  for (const p of pages) await p.evaluate(() => { const S = Core.TRKI_SPLET, n = window.__trk = { sent: 0, acked: 0, taken: 0, other: 0, ks: [], why: [] }, po = S.poslji, sp = S.sprejmi, pt = S.potrjen;
    S.poslji = (...a) => { const o = po(...a); n.sent += o.length; return o; };
    S.sprejmi = (...a) => { const r = sp(...a); if (r === 1) { n.taken++; n.ks.push(a[1].od + ':' + a[1].za + ':' + a[1].k); } else { n.other++;
      const u = S.beri(a[1], a[2], a[3], a[4], 0);   // (why it was not taken, for the report: its age in ms, and whether reading it alone called it late)
      n.why.push(r + ':' + Math.round(a[2] - a[1].at) + ' ms:' + (!u ? 'unread' : u.star ? 'late or parting' : 'bounded or twice')); } return r; };
    S.potrjen = (...a) => { const r = pt(...a); if (r) n.acked++; return r; }; });

  await A.page.evaluate(() => { window.__game.onAction('to-online'); window.__game.onAction('net-host'); });
  const code = await until(A.page, () => { const n = window.__game.net; return n && n.code && n.code.length === 4 ? n.code : null; });
  for (const x of P.slice(1)) { await x.page.evaluate((code) => { window.__game.onAction('to-online'); document.getElementById('on-code').value = code; window.__game.onAction('net-join'); }, code); await wait(400); }
  await until(A.page, () => { const n = window.__game.net; return n && n.players.length === 3; });
  for (const p of pages.slice(1)) await until(p, () => { const n = window.__game.net; return !!(n && n.players.length === 3 && n.synced); });
  await A.page.evaluate(() => { const t = document.getElementById('on-track'); t.value = PROGA; t.dispatchEvent(new Event('change')); const l = document.getElementById('on-laps'); l.value = '3'; l.dispatchEvent(new Event('change')); });
  await A.page.evaluate(() => window.__game.onAction('net-go'));
  await Promise.all(pages.map(p => until(p, () => { const g = window.__game; return !!(g.race && g.net && g.net.race && g.race.state === 'racing'); }, null, 120000)));
  const st = await Promise.all(pages.map(p => p.evaluate(() => { const g = window.__game, R = g.net.race; return { me: g.net.me, grid: R.grid, n: g.race.cars.length }; })));
  T.check('the race: three cars on every page, the same grid', st.every(s => s.n === 3 && s.grid.join() === st[0].grid.join()), JSON.stringify(st));
  await wait(1500);   // (the cars stand on the grid: nobody drives)
  const calm = await Promise.all(pages.map(p => p.evaluate(() => Object.assign({ v: Math.hypot(window.__game.race.player.vx, window.__game.race.player.vz) }, window.__trk))));
  T.check('nobody touches: no message of a knock', calm.every(c => c.sent === 0 && c.taken === 0 && c.other === 0 && c.v < 0.5), JSON.stringify(calm));

  // the car to be hit goes back along the straight on its own page, away from the others, and stands there; then the other page's car
  // behind it (where that page sees it), standing; then sent into it
  const ram = async (X, Y, id, sp) => {
    await Y.page.evaluate(() => { const P = window.__game.race.player; P.x = P.px = P.x - Math.cos(P.h) * 40; P.z = P.pz = P.z - Math.sin(P.h) * 40; P.vx = P.vz = 0; P.w = 0; });
    await wait(1200);
    await X.page.evaluate((id) => { const r = window.__game.race, P = r.player, F = r.remotes.find(c => c.netOf.id === id), ch = Math.cos(F.h), sh = Math.sin(F.h);
      P.x = P.px = F.x - ch * 7; P.z = P.pz = F.z - sh * 7; P.h = P.ph = F.h; P.vx = P.vz = 0; P.w = 0; }, id);
    await wait(800);
    await X.page.evaluate((sp) => { const P = window.__game.race.player; P.vx = Math.cos(P.h) * sp; P.vz = Math.sin(P.h) * sp; P.w = 0; }, sp);
  };
  const read = (x) => x.page.evaluate(() => { const g = window.__game, P = g.race.player; return Object.assign({ v: +Math.hypot(P.vx, P.vz).toFixed(2), x: P.x, z: P.z, state: g.race.state, ok: ['x', 'z', 'h', 'vx', 'vz', 'w'].every(k => Number.isFinite(P[k])) }, window.__trk, { ks: window.__trk.ks.slice() }); });
  const sum = (o) => ({ sent: o.sent, acked: o.acked, taken: o.taken, other: o.other, ks: o.ks.join(), why: o.why.join() });
  const knock = async (name, X, Y, Z, sp) => {   // X's car into Y's standing car; Z's has no part in it
    const idY = await Y.page.evaluate(() => window.__game.net.me), x0 = await read(X), z0 = await read(Z);
    await ram(X, Y, idY, sp);
    const y0 = await read(Y);
    // (the car that stood rolls on its own page: on the deciding phone by its own share, on the other only by the message)
    const moved = await until(Y.page, (o) => { const P = window.__game.race.player; return Math.hypot(P.x - o.x, P.z - o.z) > 0.5 ? +Math.hypot(P.x - o.x, P.z - o.z).toFixed(2) : null; }, { x: y0.x, z: y0.z }, 20000).catch(() => 0);
    await wait(2500);
    const x1 = await read(X), y1 = await read(Y), d = (a, b) => ({ sent: a.sent - b.sent, acked: a.acked - b.acked, taken: a.taken - b.taken });
    const dx = d(x1, x0), dy = d(y1, y0), dec = dx.sent ? dx : dy, oth = dx.sent ? dy : dx;   // (the deciding phone: the one that sent)
    T.check(name + ': the standing car rolls on its own page, one phone sent the share and got its answer, the other took it',
      moved > 0.5 && dx.sent + dy.sent >= 1 && dec.acked >= 1 && oth.taken >= 1 && oth.sent === 0 && dec.taken === 0 && oth.taken <= dec.sent && x1.ok && y1.ok,
      JSON.stringify({ moved, rammer: sum(x1), stood: sum(y1) }));
    const z1 = await read(Z);
    T.check(name + ': the third phone sends and takes nothing (its car stands, if it stood)', z1.sent === z0.sent && z1.taken === z0.taken && z1.other === z0.other && (z0.v >= 0.5 || z1.v < 0.5), JSON.stringify(Object.assign(sum(z1), { v0: z0.v, v: z1.v })));
    T.check(name + ': no share taken twice', new Set(x1.ks).size === x1.ks.length && new Set(y1.ks).size === y1.ks.length, JSON.stringify({ rammer: x1.ks, stood: y1.ks }));
  };
  await knock('two friends (through the host)', B, C, A, 9);
  await knock('the host and a friend', A, B, C, 9);

  const end = await Promise.all(P.map(read));
  T.check('the race goes on on every page', end.every(e => e.state === 'racing' && e.ok), JSON.stringify(end.map(e => ({ state: e.state, v: e.v }))));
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
