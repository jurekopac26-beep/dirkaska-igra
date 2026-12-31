// A race with a friend over the internet: two browser pages play the two phones. They connect through a PeerJS server of
// the test's own (the game uses the public one) and a direct WebRTC connection, as on real phones.
// - a wrong room code gives a clear message
// - the room: the host's code, the friend joins with it, both see both players; the host's track and laps reach the friend
// - the clocks: the friend's clock matches the host's
// - the race: both start at the same planned moment, each sees the other's car where the other really is, both finish, and
//   both result screens show the same two times
// - the host's weather: the second race in the rain on both phones; it is the pursuit with friends (js/zabava/beg.js): the room's
//   choice, the same traffic on both, the friend's patrol car, the host caught and the end on both phones
// - the friend leaves in the middle of a (third) race: the host is told, the race goes on alone, the friend is shown as gone
// - quick match (no code): the first waits, the next connects at once; a third comes into the same room (up to 22); the host
//   starts before the room is full: the race is for the three in it (a big grid's states here from three cars on: 10 a second, passed
//   on by the host in batches; each sees the others move), the room takes nobody more and the next one waits in a new room; two
//   tapping at the same moment meet; a leftover of a dead waiter is skipped; a full room (here of three) starts its race by itself
//   node tests/browser/online.test.mjs
import net from 'node:net';
import { createRequire } from 'node:module';
import { serve, launch, openGame, startTrack, checker, PROGA } from './lib.mjs';

const require = createRequire(import.meta.url);
const { PeerServer } = require('peer');
const WebSocket = require('ws');
const T = checker('online (two players)');
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const port = await new Promise((resolve) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolve(p)); }); });
const peerHttp = await new Promise((resolve) => PeerServer({ port, host: '127.0.0.1', path: '/' }, resolve));   // (the callback gets its http server)
const srv = await serve();
const browser = await launch(['--disable-features=WebRtcHideLocalIpsWithMdns']);   // (local addresses as they are: both pages are on this machine)
// no STUN/TURN servers: both pages are on this machine, the test needs nothing from the internet
const init = { content: `window.__peerOpts = ${JSON.stringify({ host: '127.0.0.1', port, path: '/', secure: false, config: { iceServers: [] } })};` };
const settings = { quality: 'normal', shadows: 0, camera: 'chase', zoom: 1.2, carV: 2 };   // (carV: the car as set here, not the new players' default)
const open = (name, car, color, more) => openGame(browser, srv.base + '/index.html', Object.assign({ name, car, color }, settings), { width: 360, height: 300 }, { init: more ? { content: init.content + more } : init });
const netOf = (p) => p.evaluate(() => window.__game.net);
const until = (p, fn, arg, ms = 60000) => p.waitForFunction(fn, arg, { timeout: ms, polling: 200 }).then(h => h.jsonValue());
// the host started a race: until the friend races too. The game itself gives the phones 45 s for the track (NET_PREP), then each builds its race
// and the lights go: 60 s for it all can run out on a busy machine with nothing wrong (measured: 25 to 49 s, once over 60; docs/nestabilni-testi.md,
// 34). A race that the host called off is a failure at once, with the game's own message
const racingAt = async (host, friend) => {
  const off = until(host, () => { const n = window.__game.net; return !n || (!n.setup && !n.race) ? document.getElementById('toast').textContent || 'no message' : null; }, null, 120000).catch(() => null);
  const on = until(friend, () => { const g = window.__game; return !!(g.race && g.race.state === 'racing'); }, null, 120000);
  const why = await Promise.race([on.then(() => null), off.then(m => m === null ? on.then(() => null) : m)]);
  if (why !== null) { on.catch(() => {}); throw new Error('the host called the race off: ' + why); }
};
// the host starts the next race of the two (its track is new to both). The page that has the track first draws nothing till the race: it drew the
// room over the finished world, in software and on the same processor, while the other still built its own, and the host rightly called the race
// off after 45 s (docs/nestabilni-testi.md, 33 and 34; the same in online-pocasen). The connection does not need the frames
const go = async (host, friend) => {
  for (const p of [host, friend]) await p.evaluate(() => { const raf = window.requestAnimationFrame, t0 = performance.now(), ld = document.getElementById('loading'); let on = false, seen = false, held = null; window.__built = null;
    const t = setInterval(() => { const n = window.__game.net, off = ld.classList.contains('off'); if (n && n.setup) on = true;
      if (on && !off) seen = true; if (on && seen && off && window.__built == null) window.__built = Math.round((performance.now() - t0) / 1000);
      if (window.__built != null && !held && n && n.setup) { held = []; window.requestAnimationFrame = (f) => held.push(f); }
      if (!n || (on && !n.setup)) { clearInterval(t); window.requestAnimationFrame = raf; for (const f of held || []) raf(f); } }, 50); });
  await host.evaluate(() => window.__game.onAction('net-go'));
  try { await racingAt(host, friend); }
  finally { console.log('     the track built: ' + (await Promise.all([host, friend].map(p => p.evaluate(() => window.__built == null ? 'not yet' : window.__built + ' s').catch(() => '?')))).join(' (host), ') + ' (friend)'); }
};
let A, B, C, D, E, F, dead;
try {
  A = await open('Ana', 0, 0); B = await open('Bor', 2, 2);

  // 1. a wrong code: a clear message, back to the choice
  await B.page.evaluate(() => { window.__game.onAction('to-online'); document.getElementById('on-code').value = 'ZZZZ'; window.__game.onAction('net-join'); });
  const wrong = await until(B.page, () => { const t = document.getElementById('on-err').textContent; return t || null; }, null, 40000);
  T.check('a code without a room: a clear message', /Sobe s to kodo ni/.test(wrong), wrong);

  // 2. the room
  await A.page.evaluate(() => { window.__game.onAction('to-online'); window.__game.onAction('net-host'); });
  const code = await until(A.page, () => { const n = window.__game.net; return n && n.code && n.code.length === 4 ? n.code : null; });
  await B.page.evaluate((code) => { document.getElementById('on-code').value = code.toLowerCase(); window.__game.onAction('net-join'); }, code);
  await until(A.page, () => { const n = window.__game.net; return !!(n && n.open && n.peer); });
  await until(B.page, () => { const n = window.__game.net; return !!(n && n.open && n.peer && n.synced); });
  const room = async (p) => p.evaluate(() => ({ players: document.getElementById('on-players').textContent, status: document.getElementById('on-status').textContent, go: !document.getElementById('on-go').classList.contains('off') && !document.getElementById('on-go').disabled }));
  const rA = await room(A.page), rB = await room(B.page);
  T.check('room: the host has a 4-character code, the friend joins with it (typed in small letters)', /^[A-Z2-9]{4}$/.test(code), code);
  T.check('room: both phones list both players with their cars', /Ana \(ti\) · KAZE RS/.test(rA.players) && /Bor · LEV S/.test(rA.players) && /Bor \(ti\) · LEV S/.test(rB.players) && /Ana · KAZE RS/.test(rB.players), `host: ${rA.players} | friend: ${rB.players}`);
  T.check('room: only the host can start', rA.go && !rB.go, `host ${rA.go}, friend ${rB.go}`);
  await A.page.evaluate(() => { const t = document.getElementById('on-track'); t.value = PROGA; t.dispatchEvent(new Event('change')); const l = document.getElementById('on-laps'); l.value = '1'; l.dispatchEvent(new Event('change')); });
  const pick = await until(B.page, () => { const n = window.__game.net; return n.track === PROGA && n.laps === 1 ? { track: n.track, laps: n.laps, shown: document.getElementById('on-track').value } : null; });
  T.check("room: the host's track and laps reach the friend", pick.shown === PROGA, JSON.stringify(pick));

  // 3. the clocks: the friend's clock between two readings of the host's
  const a1 = await A.page.evaluate(() => window.__game.now()), b = await B.page.evaluate(() => window.__game.now()), a2 = await A.page.evaluate(() => window.__game.now());
  T.check("clocks: the friend's clock matches the host's", b >= a1 - 30 && b <= a2 + 30, `host ${a1.toFixed(0)}..${a2.toFixed(0)}, friend ${b.toFixed(0)}`);

  // 4. the race (1 lap of the test circuit, both on autopilot, in real time)
  for (const p of [A.page, B.page]) await p.evaluate(() => { window.__game.autoDrive = true; });
  // (the start's frames: the shared clock's first reading in every drawn frame, the one the lights go by (updatePhase); only read, the
  // readings the same; and the front row as it stands in the last frame before the start: asked from here it can come after the lights, when
  // one frame takes seconds and the host's car is already off; docs/nestabilni-testi.md, 34)
  // (and every frame's own time, the game's, for the seconds the long ones lose: see lag below)
  for (const p of [A.page, B.page]) await p.evaluate(() => { const ts = window.__ts = [], f = (t) => { if (ts.length < 20000) { ts.push(t); requestAnimationFrame(f); } }; requestAnimationFrame(f); });
  const clock = (p) => p.evaluate(() => { const g = window.__game, now0 = Net.now, log = []; let d = -1;
    window.__clk = { log, row: null, now: () => now0(), off: () => { Net.now = now0; } };
    Net.now = function () { const t = now0.apply(this, arguments), f = g.fr.drawn; if (g.net && g.net.race && f !== d && log.length < 5000) { d = f; log.push([f, t]);
      const r = g.race; if (r && r.remote && r.state !== 'racing') window.__clk.row = { d: [r.player.dist, r.remote.dist], side: Math.sign((r.remote.x - r.player.x) * Math.sin(r.player.h) - (r.remote.z - r.player.z) * Math.cos(r.player.h)) }; } return t; }; });
  for (const p of [A.page, B.page]) await clock(p);
  await A.page.evaluate(() => window.__game.onAction('net-go'));
  const goA = await until(A.page, () => { const n = window.__game.net; return n && n.race ? n.race.goAt : null; }), goB = await until(B.page, () => { const n = window.__game.net; return n && n.race ? n.race.goAt : null; });
  T.check('race: both phones plan the same start moment', goA === goB, `host ${goA}, friend ${goB}`);
  const started = (p) => until(p, () => { const n = window.__game.net; return n && n.race && n.race.startT != null ? n.race.startT : null; }, null, 60000);   // (the moment the lights went out there)
  const [sA, sB] = await Promise.all([started(A.page), started(B.page)]);
  const row = await A.page.evaluate(() => window.__clk.row);
  T.check('race: the two side by side on the front row (the same distance to the line)', !!row && Math.abs(row.d[0] - row.d[1]) < 0.05 && row.d[0] < 0 && row.side !== 0, JSON.stringify(row));
  // (the first frame after the planned moment: the frame the lights went out in read the clock past it, the frame before it not yet. Not
  // a fixed time: two pages drawing in software on a busy machine take ~0.2-0.5 s a frame, and the one over the planned moment longer)
  // (the race's own frames alone, not the reading as the host's go comes in: a page so late that the go reached it past the moment has no
  // frame before its first one, and starts in that one)
  const onTime = (p, go, st) => p.evaluate(([go, st]) => { const L = window.__clk.log; window.__clk.off();
    let i = L.length - 1; while (i > 0 && L[i][1] > st) i--;   // (the start's frame: its first reading at or before the start's)
    const cur = L[i], prev = L[i - 1];
    return { ok: !!(cur && (!prev || (cur[0] === prev[0] + 1 && prev[1] <= go)) && cur[1] > go && st >= cur[1]), late: st - go, before: prev ? prev[1] - go : null, frame: prev ? cur[1] - prev[1] : null }; }, [go, st]);
  const [oA, oB] = await Promise.all([onTime(A.page, goA, sA), onTime(B.page, goB, sB)]);
  const saysOn = (a, b) => `host +${a.late.toFixed(0)} ms (the frame before at ${a.before == null ? '-' : a.before.toFixed(0)} ms, a frame ${a.frame == null ? '-' : a.frame.toFixed(0)} ms), friend +${b.late.toFixed(0)} ms (${b.before == null ? '-' : b.before.toFixed(0)} ms, ${b.frame == null ? '-' : b.frame.toFixed(0)} ms)`;
  T.check('race: both start on time (in the first frame after the planned moment)', oA.ok && oB.ok, saysOn(oA, oB));
  const cars = (p) => p.evaluate(() => { const r = window.__game.race; return { n: r.cars.length, me: r.player.num, it: r.remote.num, model: r.remote.m.id, grid: [r.player.grid, r.remote.grid] }; });
  const cA = await cars(A.page), cB = await cars(B.page);
  T.check("race: the two of them on the grid, each with the other's car; the same start number is changed for the friend", cA.n === 2 && cB.n === 2 && cA.model === 'levs' && cB.model === 'kaze' && cA.me === 1 && cA.it === 2 && cB.me === 2 && cB.it === 1 && cA.grid.join() === '1,2' && cB.grid.join() === '2,1',
    `host ${JSON.stringify(cA)}, friend ${JSON.stringify(cB)}`);
  // each sees the other's car where the other really is: the host's last frame showed the friend's car as it was 100 ms
  // earlier; after allowing for that and for the time between the two phones' last frames, within 12 m (a car standing still
  // or somewhere else would be off by far more)
  await wait(8000);
  const seen = [];
  for (let i = 0; i < 3; i++) {
    const va = await A.page.evaluate(() => { const r = window.__game.race; return { x: r.remote.x, z: r.remote.z, t: window.__game.net.race.frameT }; });
    const vb = await B.page.evaluate(() => { const r = window.__game.race; return { x: r.player.x, z: r.player.z, v: r.player.speed, t: window.__game.net.race.frameT }; });
    seen.push(Math.hypot(va.x - vb.x, va.z - vb.z) - vb.v * Math.abs(vb.t - (va.t - 100)) / 1000);
    await wait(1500);
  }
  const moved = await A.page.evaluate(() => window.__game.race.remote.dist);
  // the race keeps up with the shared clock also when frames are slow (here 100-300 ms: without catching up it would run at
  // 40-80 % of the real time); only a frame over 0.5 s loses time, by design (js/game.js dtNet): what those frames of this page lost, measured
  // from their own times, is not the race's fault (a busy server draws a few of them; docs/nestabilni-testi.md, 34); the rest is
  const lag = (p) => p.evaluate(() => { const g = window.__game, n = g.net.race, off = performance.now() - g.now(), L = window.__ts, st = n.startT + off;
    let i = L.length - 1; while (i > 0 && L[i] > st) i--;   // (the frame the lights went out in: it is let go past 0.25 s, on.late)
    let lost = Math.max(0, n.startT - n.goAt - 250), long = lost > 0 ? 1 : 0; const i0 = i + 1; for (i++; i < L.length; i++) { const d = L[i] - L[i - 1] - 500; if (d > 0) { lost += d - (i === i0 ? st - L[i - 1] : 0); long++; } }   // (the first one from the start on: its time before the start is already in the line above)
    return { all: (n.frameT - n.goAt) / 1000 - g.race.time, lost: lost / 1000, long, lag: (n.frameT - n.goAt - lost) / 1000 - g.race.time, t: g.race.time }; });
  const lA = await lag(A.page), lB = await lag(B.page), says = (l) => `${l.lag.toFixed(2)} s after ${l.t.toFixed(0)} s (${l.all.toFixed(2)} s with the ${l.lost.toFixed(2)} s of its ${l.long} frames over 0.5 s)`;
  T.check('race: on both phones the race keeps up with the shared clock', [lA, lB].every(l => l.lag < Math.max(1, l.t * 0.15) && l.lag > -1), `behind by ${says(lA)}: host, ${says(lB)}: friend`);
  T.check("race: the host sees the friend's car where it is", seen.every(d => d < 12) && moved > 50, `off by ${seen.map(d => d.toFixed(1)).join(', ')} m (after allowing for the delay); friend's distance ${moved.toFixed(0)} m`);
  const [fA, fB] = await Promise.all([until(A.page, () => { const n = window.__game.net; return n && n.race && n.race.mine != null && n.race.theirs != null && document.getElementById('s-results').classList.contains('show') ? n.race : null; }, null, 300000),
    until(B.page, () => { const n = window.__game.net; return n && n.race && n.race.mine != null && n.race.theirs != null && document.getElementById('s-results').classList.contains('show') ? n.race : null; }, null, 300000)]);
  T.check('race: both finish, and both phones have the same two times', fA.mine === fB.theirs && fB.mine === fA.theirs && fA.mine > 20, `host ${fA.mine} s / ${fA.theirs} s, friend ${fB.mine} s / ${fB.theirs} s`);
  const res = async (p) => p.evaluate(() => ({ title: document.getElementById('res-title').textContent, rows: [...document.querySelectorAll('#res-table tbody tr')].map(r => r.textContent), back: document.getElementById('res-restart').textContent }));
  const qA = await res(A.page), qB = await res(B.page), hostWon = fA.mine < fA.theirs;
  T.check('results: the same order on both phones, the winner says Zmaga!', qA.rows.length === 2 && qB.rows.length === 2 && qA.rows[0].includes(hostWon ? 'Ana' : 'Bor') && qB.rows[0].includes(hostWon ? 'Ana' : 'Bor') && (hostWon ? qA : qB).title === 'Zmaga!',
    `host: ${qA.title} ${qA.rows.join(' / ')} | friend: ${qB.title} ${qB.rows.join(' / ')}`);

  // 5. back to the room: the host first. The friend is still on the results, so no start yet; the host's car leaves the
  // friend's track (it would stand there in the way). Then the friend comes back too
  await A.page.evaluate(() => window.__game.onAction('net-room'));
  const hideB = await until(B.page, () => { const r = window.__game.race; return r && r.remote.x === 1e5 ? { x: r.remote.x, title: document.getElementById('res-title').textContent } : null; }, null, 20000);
  const waitA = await A.page.evaluate(() => { window.__game.onAction('net-go'); return { status: document.getElementById('on-status').textContent, go: document.getElementById('on-go').disabled }; });   // (a start would say it loads the track)
  await B.page.evaluate(() => window.__game.onAction('net-room'));
  const inA = await until(A.page, () => !document.getElementById('on-go').disabled ? document.getElementById('on-status').textContent : null, null, 20000);
  T.check('back to the room: the host can start only once the friend is back; the car that left is off the track', hideB.title === qB.title && waitA.go && /vrne v sobo/.test(waitA.status) && /v sobi/.test(inA),
    `friend's results: ${hideB.title}, host's car off the track | host waiting: "${waitA.status}", start disabled ${waitA.go} | then: "${inA}"`);

  // 6. a second race (the friend on the left of the front row this time), in the rain the host chose (the friend's own setting is dry):
  //    the pursuit with friends up Rio do Rastro (js/zabava/beg.js, docs/novosti-e.md Novost 2). The host taps Pregon in the room's row
  //    Način and picks the friend for the patrol car; the traffic the same on both phones from the host's seed (B1), the patrol car's look
  //    on both (B2), no police of the game; the host's car 150 m up the road. Neither on the autopilot: the host's car stands, the friend's
  //    patrol car is held 8 m behind it: after 5 s caught (the host decides), the end and the results on both
  await A.page.evaluate(() => { document.querySelector('[data-set="weather"] button[data-v="rain"]').click();
    const t = document.getElementById('on-track'); t.value = 'rastro'; t.dispatchEvent(new Event('change')); });
  const ui = await A.page.evaluate(() => { const b = document.querySelector('#zb-mode [data-zbm="beg"]'), vis = !!b && !b.classList.contains('off') && !b.disabled; if (b) b.click();
    const s = document.getElementById('zb-bgsel'), opts = s ? [...s.options].map(o => o.textContent) : []; if (s) { s.value = 'g1'; s.dispatchEvent(new Event('change')); }
    return { vis, sel: !!document.querySelector('#zb-mode [data-zbm="beg"].sel'), row: !!s && !document.getElementById('zb-bgpol').classList.contains('off'), opts }; });
  const uiB = await until(B.page, () => { const r = document.getElementById('zb-mode'), b = document.querySelector('#zb-mode [data-zbm="beg"]'), s = document.getElementById('zb-bgsel');
    return r && !r.classList.contains('off') && b && b.classList.contains('sel') && s && s.value === 'g1' ? { locked: b.disabled && s.disabled } : null; }, null, 20000);
  T.check('room, the pursuit: the host taps Pregon (row Način, an open road with traffic) and the friend for the patrol car (Po vrsti first); the friend sees both, locked',
    ui.vis && ui.sel && ui.row && ui.opts.length === 3 && /^Po vrsti/.test(ui.opts[0]) && uiB.locked, JSON.stringify(ui) + ' ' + JSON.stringify(uiB));
  for (const p of [A.page, B.page]) await p.evaluate(() => { window.__game.autoDrive = false; });
  // (the test's machine draws with software: the rainy road with its traffic is built for seconds on each page, the friend's after the
  // host's, and a page that builds sends nothing. The game's patience is a phone's: 30 s from the setup, then 10 s of silence (net.js);
  // on GitHub it ran out while the friend's page still stood, »Povezava s prijateljem je prekinjena« on both (24. 12.; with the friend's
  // page held 33 s at the start the same here, every time). For this race the watchdog of both pages waits 120 s; the checks are as they were)
  for (const p of [A.page, B.page]) await p.evaluate(() => { const h = Net.hold; window.__patience = h; Net.hold = ms => h(Math.max(ms, 120000)); });
  await go(A.page, B.page);
  const gA = await A.page.evaluate(() => [window.__game.race.player.grid, window.__game.race.remote.grid]), gB = await B.page.evaluate(() => [window.__game.race.player.grid, window.__game.race.remote.grid]);
  T.check('second race: the sides of the front row change', gA.join() === '2,1' && gB.join() === '1,2', `host ${gA}, friend ${gB}`);
  const wx = await Promise.all([A.page, B.page].map(p => p.evaluate(() => ({ rain: window.__game.race.rain, wet: window.__game.race.player.wet, own: window.__game.S.weather }))));
  T.check("second race: the host's weather (rain) on both phones", wx.every(w => w.rain === 1 && w.wet < 1) && wx[1].own === 'dry', JSON.stringify(wx));
  // (each phone moves its own car up the road: the friend sees the host's car there once the host's first position has come over the
  // network, a moment after the race began on the friend's phone (on GitHub once still on the grid, 0 m: 16. 12.))
  // (on both: until the other car is ~150 m off, or gone from this phone (parked at 1e5: carGone), then why it went in the output)
  await Promise.all([A.page, B.page].map(p => until(p, () => { const r = window.__game.race; if (!r || !r.remote) return false; const g = r.player.police ? r.remote.dist - r.player.dist : r.player.dist - r.remote.dist;
    return Math.abs(g - 150) < 10 || r.remote.x === 1e5; }, null, 20000).catch(() => {})));
  const tf = await Promise.all([A.page, B.page].map(p => p.evaluate(() => { const r = window.__game.race, b = window.Zabava.list.find(f => f.id === 'beg');
    return { track: r.track.def.id, n: r.tf ? r.tf.veh.length : 0, sig: r.tf ? r.tf.veh.map(v => v.id + ':' + v.kind + ':' + v.dir + ':' + v.v0.toFixed(4) + ':' + v.col.toFixed(4)).join(' ') : '', pol: !!r.pol, me: !!r.player.police, it: !!r.remote.police,
      mode: r.zbMode, mine: b.st && b.st.mine, gap: r.player.police ? r.remote.dist - r.player.dist : r.player.dist - r.remote.dist, gone: r.remote.x === 1e5 ? document.getElementById('toast').textContent + ' @' + (+r.time || 0).toFixed(1) + ' s' : '' }; })));
  T.check('second race, the pursuit: the same traffic on both phones (the host\'s seed), the friend in the patrol car on both, no police of the game',
    tf.every(x => x.track === 'rastro' && x.n > 5 && !x.pol) && tf[0].sig === tf[1].sig && !tf[0].me && tf[0].it && tf[1].me && !tf[1].it,
    tf.map(x => `${x.track}: ${x.n} vehicles, patrol me ${x.me} / friend ${x.it}, game police ${x.pol}`).join(' | ') + ` | the same vehicles: ${tf[0].sig === tf[1].sig}`);
  T.check('second race, the pursuit (zbMode beg) on both: the host runs, the friend drives the patrol, the host\'s car ~150 m up the road on both', tf.every(x => x.mode === 'beg') && tf[0].mine === 'run' && tf[1].mine === 'pol' && tf.every(x => Math.abs(x.gap - 150) < 10),
    tf.map(x => `${x.mode} ${x.mine} ${x.gap.toFixed(1)} m${x.gone ? ' (the other car gone: ' + x.gone + ')' : ''}`).join(' | '));
  await B.page.evaluate(() => { const g = window.__game; window.__hold = setInterval(() => { const r = g.race; if (!r || !r.remote || g.phase !== 'racing') return;
    const o = r.remote, P = r.player; P.place(o.x - Math.cos(o.h) * 8, o.z - Math.sin(o.h) * 8, o.h); P.y = P.py = o.y; P.vx = P.vz = P.vy = P.w = 0; P.q = r.track.query(P.x, P.z, -1, P.q); }, 40); });
  const caught = await Promise.all([A.page, B.page].map(p => until(p, () => { const t = document.getElementById('res-title').textContent;
    return document.getElementById('s-results').classList.contains('show') && /Ulovljen|Ujel si/.test(t) ? { title: t, rows: [...document.querySelectorAll('#res-table tbody tr')].map(r => r.textContent), out: window.__game.race.isOut(window.__game.race.player), mine: window.__game.net.race.mine } : null; }, null, 90000)));
  await B.page.evaluate(() => clearInterval(window.__hold));
  for (const p of [A.page, B.page]) await p.evaluate(() => { Net.hold = window.__patience; });   // (the game's own patience again)
  T.check('the pursuit: the patrol 8 m behind for 5 s: the host caught (Ulovljen!, pulled over, its finish 100000 s less the time), the friend\'s chase over (Ujel si 1 od 1); on both the patrol first, then the caught',
    caught[0].title === 'Ulovljen!' && caught[0].out && caught[0].mine > 99000 && caught[1].title === 'Ujel si 1 od 1' && caught.every(x => x.rows.length === 2 && /Bor/.test(x.rows[0]) && /Ujel 1 od 1/.test(x.rows[0]) && /Ana/.test(x.rows[1]) && /Ulovljen po/.test(x.rows[1])),
    caught.map(x => `${x.title}: ${x.rows.join(' / ')}`).join(' | '));
  // 6b. back to the room (by turn the host's patrol next: Po vrsti (Ana)), the race again (Dirka), the test circuit; the friend leaves in the middle
  await A.page.evaluate(() => window.__game.onAction('net-room')); await B.page.evaluate(() => window.__game.onAction('net-room'));
  await until(A.page, () => !document.getElementById('on-go').disabled || null, null, 20000);
  const turn = await A.page.evaluate(() => { const s = document.getElementById('zb-bgsel'), first = s ? s.options[0].textContent : ''; document.querySelector('#zb-mode [data-zbm=""]').click();
    const t = document.getElementById('on-track'); t.value = PROGA; t.dispatchEvent(new Event('change')); return { first, off: document.getElementById('zb-bgpol').classList.contains('off'), sel: !!document.querySelector('#zb-mode [data-zbm=""].sel') }; });
  T.check('room again: by turn the host next (Po vrsti (Ana)); back to Dirka, the patrol\'s choice hidden', turn.first === 'Po vrsti (Ana)' && turn.off && turn.sel, JSON.stringify(turn));
  for (const p of [A.page, B.page]) await p.evaluate(() => { window.__game.autoDrive = true; });
  // (both pages stand still from the grid to 0.8 s past the planned moment, as on a busy machine or a phone busy with something else: the race
  // begins in the first frame after it there too, not a frame later with the five lights still to come; docs/nestabilni-testi.md, 50)
  for (const p of [A.page, B.page]) { await clock(p); await p.evaluate(() => { const g = window.__game, now = window.__clk.now; window.__stood = null;
    const t = setInterval(() => { const n = g.net, r = n && n.race; if (!n) clearInterval(t); if (!r || r.startT != null || g.phase !== 'intro') return;
      clearInterval(t); const from = now(); while (now() < r.goAt + 800); window.__stood = { from: from - r.goAt }; }, 5); }); }
  await go(A.page, B.page);
  const st3 = await Promise.all([A.page, B.page].map(p => p.evaluate(() => { const r = window.__game.net.race; return { go: r.goAt, st: r.startT, stood: window.__stood }; })));
  const [o3A, o3B] = await Promise.all([onTime(A.page, st3[0].go, st3[0].st), onTime(B.page, st3[1].go, st3[1].st)]);
  T.check('third race: both pages stood still over the start: each starts in its first frame after the planned moment', st3.some(x => x.stood) && o3A.ok && o3B.ok,
    `${saysOn(o3A, o3B)}; stood still from ${st3.map(x => x.stood ? (x.stood.from / 1000).toFixed(1) + ' s' : 'not at all').join(' and ')}`);
  const plain = await A.page.evaluate(() => ({ mode: window.__game.race.zbMode || '', tf: !!window.__game.race.tf, it: !!window.__game.race.remote.police }));
  T.check('third race: a race again (no pursuit, no traffic, no patrol car)', !plain.mode && !plain.tf && !plain.it, JSON.stringify(plain));
  await wait(3000);
  await B.ctx.close();
  const gone = await until(A.page, () => { const n = window.__game.net; return n && n.race && n.race.left ? { toast: document.getElementById('toast').textContent, dist: window.__game.race.remote.dist, state: window.__game.race.state } : null; }, null, 40000);
  T.check('the friend leaves mid-race: the host is told, the race goes on, the friend is out of the way', /Prijatelj|prekinjena/.test(gone.toast) && gone.dist < -1e8 && gone.state === 'racing', JSON.stringify(gone));
  // (the host's page has no part in what follows, and it would draw its race, and its view after the finish, at full rate under the
  // six pages below: on one core the four open in 69 s without it and 89 s with it, the race of three starts 25 s after the track
  // is chosen and not 38 s. Closed like the friend's; its errors are kept for the last check)
  await A.ctx.close();
  // 7. quick match: no code, one button
  const big = 'window.__netBig = 2;';   // (a grid of three is big here: the batches of a big grid)
  // (a page that waits for the others draws nothing meanwhile: four title pages drawn in software on the same processor made one track's build
  // three times as long, 34 to 42 s instead of 11 s on two cores, and in CI over startTrack's two minutes; docs/nestabilni-testi.md, 43.
  // Each draws while it opens and builds, and all of them again before the first tap)
  const draws = (x, on) => x.page.evaluate((on) => {
    if (!on && !window.__held) { const raf = window.requestAnimationFrame, held = []; window.__held = () => { window.requestAnimationFrame = raf; window.__held = null; for (const f of held) raf(f); }; window.requestAnimationFrame = (f) => held.push(f); }
    else if (on && window.__held) window.__held(); }, on);
  C = await open('Cene', 0, 0, big); await draws(C, false); D = await open('Dana', 1, 1, big); await draws(D, false);
  E = await open('Eva', 2, 2, big); await draws(E, false); F = await open('Fani', 3, 3, big); await draws(F, false);
  const tap = (x) => x.page.evaluate(() => { window.__game.onAction('to-online'); window.__game.onAction('net-wait'); });
  const leave = (x) => x.page.evaluate(() => window.__game.onAction('to-title'));
  // (who waits answers late when the machine is busy; by the game's own clocks one round then takes up to 28 s: 6 s for the place, 12 s more for the
  // line once it has answered, 10 s alone on the next place before the first is asked again. 40 s was less than two rounds. How long it took stands in the result)
  const took = [];
  const paired = async (x, name) => {
    const t = Date.now(), role = await until(x.page, (n) => { const g = window.__game.net; return g && g.open && g.peer && g.peer.name === n ? g.role : null; }, name, 90000).catch(() => null);
    took.push(((Date.now() - t) / 1000).toFixed(1));
    if (role) return role;
    const at = await Promise.all([C, D, E, F].map(q => q.page.evaluate(() => { const g = window.__game.net; return [g && g.role, g && g.open, g && g.peer && g.peer.name, document.getElementById('on-status').textContent]; }).catch(() => 'gone')));
    throw new Error(`${name} not met in 90 s; Cene, Dana, Eva, Fani: ${JSON.stringify(at)}`);
  };
  const secs = () => ' (' + took.splice(0).join(' + ') + ' s)';
  const still = (x) => x.page.evaluate(() => { const g = window.__game.net; return !!(g && !g.open && !g.peer); });
  // (the three have the track of their race before the room, one page after another: built by all three at once beside two more pages, on a
  // slow server it is not there within the host's 45 s and the race is called off, rightly; docs/nestabilni-testi.md, 34)
  const built = [];
  try { for (const x of [C, D, E]) { const t = Date.now(); await draws(x, true); await startTrack(x.page, 'krasnahorka'); built.push(((Date.now() - t) / 1000).toFixed(1)); await leave(x); await draws(x, false); } }
  finally { console.log('     the three have the track, one after another: ' + (built.join(', ') || 'none') + ' (s)'); }
  for (const x of [C, D, E, F]) await draws(x, true);
  await tap(C);
  const cw = await until(C.page, () => { const t = document.getElementById('on-status').textContent; return /Čakam, da se kdo pridruži/.test(t) ? { t, back: document.getElementById('on-back').textContent, box: document.getElementById('on-codebox').classList.contains('off') } : null; }, null, 30000);
  T.check('quick match: the first waits with a cancel button and no code', cw.back === 'Prekliči' && cw.box, JSON.stringify(cw));
  await wait(1500); await tap(D);
  const [rC, rD] = [await paired(C, 'Dana'), await paired(D, 'Cene')];
  T.check('quick match: the second one taps and they are connected (the first is the host), no code needed', rC === 'host' && rD === 'guest', `${rC} / ${rD}` + secs());
  await until(D.page, () => window.__game.net.synced, null, 20000);
  await tap(E);
  const rE = await until(E.page, () => { const g = window.__game.net; return g && g.open && g.synced && g.players.length === 3 ? { role: g.role, host: g.peer && g.peer.name } : null; }, null, 40000);
  const room3 = await until(C.page, () => { const g = window.__game.net; return g && g.players.length === 3 ? { status: document.getElementById('on-status').textContent, players: document.getElementById('on-players').textContent, go: !document.getElementById('on-go').disabled, locked: g.locked } : null; }, null, 20000);
  const d3 = await until(D.page, () => { const g = window.__game.net; return g && g.players.length === 3 ? document.getElementById('on-status').textContent : null; }, null, 20000);
  T.check('quick match: a third one taps and comes into the same room (up to 22); everyone sees the three, the host can start now', rE.role === 'guest' && rE.host === 'Cene' && /V sobi vas je 3 od 22/.test(room3.status) && /V sobi vas je 3 od 22/.test(d3) &&
    ['Cene', 'Dana', 'Eva'].every(n => room3.players.includes(n)) && room3.go && !room3.locked, `${JSON.stringify(rE)} | host: ${JSON.stringify(room3)} | Dana: ${d3}`);
  // the host starts before the room is full: the race is for the three; the next one to tap waits in a new room
  // (Krásna Hôrka: its race loads scripts of its own, the region's traffic; see the versions below)
  for (const x of [C, D, E]) await x.page.evaluate(() => { window.__game.autoDrive = true; const t = document.getElementById('on-track'); if (t.value !== 'krasnahorka' && window.__game.net.role === 'host') { t.value = 'krasnahorka'; t.dispatchEvent(new Event('change')); } });
  await C.page.evaluate(() => window.__game.onAction('net-go'));
  const lockC = await C.page.evaluate(() => { const g = window.__game.net; return { locked: g.locked, grid: g.setup ? g.setup.grid : g.race ? g.race.grid : null }; });
  await tap(F);
  await until(F.page, () => /Čakam, da se kdo pridruži/.test(document.getElementById('on-status').textContent) || null, null, 30000); await wait(2000);
  const fAlone = await still(F), fRole = await F.page.evaluate(() => window.__game.net.role);
  T.check('quick match: the host starts early: the race is for the three in the room, which takes nobody more; the next one waits in a new room', lockC.locked && lockC.grid && lockC.grid.length === 3 && fAlone && fRole === 'host',
    `host ${JSON.stringify(lockC)}, Fani alone ${fAlone} (${fRole})`);
  await Promise.all([C, D, E].map(x => until(x.page, () => { const g = window.__game; return !!(g.race && g.race.state === 'racing' && g.net && g.net.race); }, null, 240000)));   // (three worlds built at once: over 90 s on a slow machine)
  // (each page's own way, frame by frame: the shared clock and where its car was then; only read)
  for (const x of [C, D, E]) await x.page.evaluate(() => { const log = window.__way = [], f = () => { const g = window.__game, n = g.net && g.net.race; if (!n || !g.race) return;
    if (n.frameT && (!log.length || log[log.length - 1][0] !== n.frameT)) log.push([n.frameT, g.race.player.dist, g.race.player.speed]); if (log.length < 20000) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  // (7 s of the race on every page, by the race's own clock and not the test's: a frame over 0.5 s loses time by design, so on a busy machine 12 s
  // here were 3 s of the race, and the last on the grid, 16.5 m behind the line, was rightly not yet 5 m over it; docs/nestabilni-testi.md, 48)
  const drove = Date.now();
  await Promise.all([C, D, E].map(x => until(x.page, () => { const r = window.__game.race; return !!(r && r.time >= 7); }, null, 120000)));
  console.log(`     7 s of the race of three on every page: after ${((Date.now() - drove) / 1000).toFixed(1)} s`);
  // (first what each page shows, then all three ways: they reach past every frame that was looked at. Of each other car the place shown and how
  // old it is, ms: since the frame in which that car was exactly there, a state carries it to 0.01 m; null: it never was there)
  const look = async () => {
    const vs = await Promise.all([C, D, E].map(x => x.page.evaluate(() => { const g = window.__game, r = g.race; return { me: g.net.me, big: g.net.race.big, f: g.net.race.frameT, cars: r.cars.length, seen: Object.fromEntries(r.remotes.map(c => [c.netOf.id, c.dist])) }; })));
    const ways = await Promise.all([C, D, E].map(x => x.page.evaluate(() => window.__way)));
    const last = ways.map(w => w.slice(-6)), frame = Math.round(Math.max(...last.map(w => (w.length > 1 ? (w[w.length - 1][0] - w[0][0]) / (w.length - 1) : 0))));   // (the slowest page's)
    const at = (id, t) => (ways[vs.findIndex(o => o.me === id)] || []).filter(e => e[0] <= t).pop();   // (its last frame at or before t)
    for (const v of vs) { v.frame = frame; v.was = Object.fromEntries(Object.entries(v.seen).map(([id, d]) => {
      const q = (ways[vs.findIndex(o => o.me === id)] || []).filter(e => Math.abs(e[1] - d) < 0.0051).pop(); const h = v.me === 'h' || id === 'h' ? [v.f] : at('h', v.f), o = h && at(id, h[0]);   // (off: from its place in the last frame that could be here by then, passed on in one of the host's; may: how much at most)
      return [id, q ? { at: q[0], old: Math.round(v.f - q[0]), off: o ? +Math.abs(d - o[1]).toFixed(1) : null, may: o ? +(40 + 0.4 * o[2]).toFixed(1) : 0 } : null]; })); }
    return vs;
  };
  // (the place shown is one the car really had, on any machine, and not long ago: a second and a frame each of the sender, the host and the one who
  // looks; 0.2 to 0.4 s here with quick frames, a car 3 s behind fails. With frames over a second what has come waits for many of them, up to 40 s
  // with nothing wrong: how old it is then says nothing about the game, and the place must be a later one than at the first look instead: a car
  // that stands or gets no word fails there too, one that is only late does not. With frames up to 1.5 s it is also off by at most 40 m and 0.4 s
  // at its speed from where it was in the last frame that could be here: 3 s behind fails there too; docs/nestabilni-testi.md, 48. Read again, a
  // second apart, at most five times)
  const fine = (views, first) => views.every((v, i) => v.big && v.cars === 3 && Object.keys(v.seen).length === 2 && Object.entries(v.seen).every(([id, d]) => {
    const w = v.was[id], w0 = first[i].was[id]; return d > 5 && w && (w.old < 1000 + 3 * v.frame || (v.frame > 1000 && w0 && w.at > w0.at)) && (v.frame > 1500 || (w.off !== null && w.off < w.may)); }));   // (off the grid)
  let views = await look();
  const first = views;
  for (let k = 0; k < 5 && !fine(views, first); k++) { await wait(1000); views = await look(); }
  T.check('quick match, the race of three (a big grid: 10 states a second, the host passes them on in batches): three cars on every page, each sees the other two move where they are',
    fine(views, first), JSON.stringify(views));
  await leave(E); await leave(F); await leave(C); await leave(D); await wait(1500);
  await Promise.all([tap(C), tap(D)]);
  const [sC, sD] = [await paired(C, 'Dana'), await paired(D, 'Cene')];
  T.check('quick match: two who tap at the same moment meet (one waits, one connects)', sC !== sD && [sC, sD].includes('host'), `${sC} / ${sD}` + secs());
  await leave(C); await leave(D); await wait(1500);
  // a waiting place whose owner is gone without a word (a phone that lost its network): skipped after a few seconds
  const vers = await Promise.all([C, D, E, F].map(q => q.page.evaluate(() => ({ v: window.__game.ver, n: document.querySelectorAll('script[src]').length }))));
  T.check('the same game is the same version on every phone, whatever tracks each has driven (the scripts a race added do not count)',
    vers.every(x => x.v === vers[0].v) && new Set(vers.map(x => x.n)).size > 1, JSON.stringify(vers));
  const ver = vers[2].v.replace(/[^A-Za-z0-9]/g, '');
  for (let k = 0; ; k++) {   // (the place must really be the dead one's: OPEN, not ID-TAKEN while the last room's host still holds it)
    dead = new WebSocket(`ws://127.0.0.1:${port}/peerjs?key=peerjs&id=apex-racing-dirkaska-q${ver}-0&token=dead`);
    const first = await new Promise((res) => { dead.once('message', (m) => res(String(m))); dead.once('error', (e) => res('error ' + e.message)); dead.once('close', () => res('closed')); });
    if (/"OPEN"/.test(first)) break;
    try { dead.terminate(); } catch (_) { }
    if (k >= 100) throw new Error('place 0 never free for the dead socket: ' + first);
    await wait(200);
  }
  await wait(500);
  await tap(E); await wait(500); await tap(F);
  const [tE, tF] = [await paired(E, 'Fani'), await paired(F, 'Eva')];
  // (both wait 6 s on the dead place, 0.5 s apart; which one then takes the next place first is up to how busy each page is: either may host
  // (GitHub and here, 20. 12.: guest / host), but they meet each other)
  T.check('quick match: a dead waiting place is skipped, the two still meet', [tE, tF].sort().join() === 'guest,host', `${tE} / ${tF}` + secs());
  await leave(E); await leave(F);
  try { dead.terminate(); } catch (_) { } await wait(1500);
  // a full room starts its race by itself (here a room of three: Počakaj prijatelja takes up to 22)
  const [G, H, I] = [C, D, E];
  for (const x of [G, H, I]) await x.page.evaluate(() => { window.__quickRoom = 3; });
  await tap(G); await until(G.page, () => /Čakam, da se kdo pridruži/.test(document.getElementById('on-status').textContent) || null, null, 30000);
  await tap(H); await until(H.page, () => { const g = window.__game.net; return !!(g && g.open && g.synced); }, null, 40000);
  for (const x of [G, H, I]) await x.page.evaluate(() => { window.__game.autoDrive = true; });
  await tap(I);
  // (the room's status as its host shows it: the one who waits first is the host as a rule, but on a busy machine the server can drop the
  // waiting one for a moment, its place found taken when it comes back, and then another of the three is the host. Read on whichever page
  // is the host, the room's three there; exactly one host)
  const rooms = await Promise.all([G, H, I].map(x => until(x.page, () => { const g = window.__game.net; return g && g.players.length === 3 ? { role: g.role, status: document.getElementById('on-status').textContent, locked: g.locked } : null; }, null, 40000)));
  const roles = rooms.map(r => r.role), fullG = Object.assign({ roles }, rooms[roles.indexOf('host')] || rooms[0]);
  const auto = await Promise.all([G, H, I].map(x => until(x.page, () => { const g = window.__game; return g.race && g.net && g.net.race ? { cars: g.race.cars.length, grid: g.net.race.grid.length } : null; }, null, 90000)));
  T.check('quick match: a full room starts its race by itself (all three on the grid), and takes nobody more', roles.filter(r => r === 'host').length === 1 && /Soba je polna \(3\)/.test(fullG.status) && fullG.locked && auto.every(a => a.cars === 3 && a.grid === 3), `${JSON.stringify(fullG)} | ${JSON.stringify(auto)}`);
  for (const x of [G, H, I]) await leave(x);
  // the game's version counts the files loaded only later too (a region's traffic, a track's data, the career's atlas): a new stamp on
  // one of them alone is another version, the same page read again is the same one
  // (the pages that have done their part are closed first: each goes on drawing the race it left behind the title, one graphics process draws them
  // all, and with four of them a new page took 122 and 141 s to open, without them 12 and 10 s, docs/nestabilni-testi.md, 34)
  for (const x of [C, D, E, F]) await x.ctx.close();
  // (a page of its own without the service worker, which would answer the reload itself)
  const V = await openGame(browser, srv.base + '/index.html', settings, { width: 360, height: 300 }, { context: { serviceWorkers: 'block' } });
  let stamped = null, hits = 0;
  await V.page.route('**/index.html', async (rt) => { const r = await rt.fetch(), html = await r.text(), out = stamped ? html.replace(stamped, `${stamped.slice(0, -1)}?v=0123abcd"`) : html; if (out !== html) hits++; await rt.fulfill({ response: r, body: out }); });
  const verWith = async (file) => { stamped = file && `"${file}"`; await V.page.reload(); await V.page.waitForFunction(() => window.__game, null, { timeout: 180000 }); return V.page.evaluate(() => window.__game.ver); };
  const later = ['js/promet/adaks.js', 'js/data/montreal.js', 'js/kariera-atlas-blizu.js'], same = await verWith(null), byFile = [];
  for (const f of later) byFile.push(await verWith(f));
  T.check('a change in a file loaded only later (traffic, track data, the atlas) is another version too', same === vers[0].v && hits === later.length && new Set([same, ...byFile]).size === later.length + 1,
    `${same} | ${later.map((f, i) => f + ' ' + byFile[i]).join(', ')} | changed pages ${hits}`);
  await V.ctx.close();
  T.check('no page errors (quick match)', ![C, D, E, F, V].some(x => x.errors.length), [C, D, E, F, V].flatMap(x => x.errors).slice(0, 5).join(' | '));
  T.check('no page errors', !A.errors.length && !B.errors.length, A.errors.concat(B.errors).slice(0, 5).join(' | '));
} catch (e) {
  T.check('the test ran to the end', false, String(e && e.message || e).split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 12).join(' | '));   // (a wait that timed out: what was waited for, and how far the page got, is in the message)
  if (A && B) console.log('page errors: ' + (A.errors.concat(B.errors).slice(0, 5).join(' | ') || 'none'));
} finally {
  await browser.close(); await srv.close();
  try { if (dead) dead.terminate(); } catch (_) { }
  peerHttp.closeAllConnections(); peerHttp.close();
}
T.done();
process.exit(process.exitCode || 0);   // (the PeerJS server library keeps a timer running)
