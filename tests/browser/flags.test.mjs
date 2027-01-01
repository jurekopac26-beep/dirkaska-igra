// Yellow flags, the safety car and penalties in the game (the Red Bull Ring, the player on autopilot): the safety car out (the message,
// the board on the HUD, the car with its flashing light bar drawn, on the minimap), in and green again at the line; a car stopped ahead
// (a yellow flag: the message, the marshal's flag beside the track, the flag on the HUD in the zone); the player overtaking under the
// yellow flag (the warning with a countdown on the HUD, then +5 s) and the penalty in the results.
//   node tests/browser/flags.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const SEME = process.env.SEME || '7';   // (the race's seed)
const T = checker('flags: yellow, the safety car, penalties');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html?proga=rbring&t=1&seme=' + SEME, { quality: 'normal', shadows: 0, camera: 'chase', track: 'rbring', weather: 'dry' }, { width: 390, height: 844 }, { seed: +SEME });
  const hud = () => page.evaluate(() => { const r = window.__game.race, F = r.fl, el = (id) => document.getElementById(id), fi = Render.flagInfo();
    return { sc: F.sc && F.sc.state, yel: F.yel.length, flag: el('h-flag').className + ':' + el('h-flag').textContent, msg: el('h-msg').textContent, toast: el('toast').textContent,
      scDrawn: fi.sc && fi.scCar === (F.sc && F.sc.car), lamp: fi.lampOn, marshals: fi.flags, pen: r.player.fl ? r.player.fl.pen : 0, phase: window.__game.phase }; });
  // step the race (paused, on autopilot), the HUD after it and two drawn frames. The race stays paused and is the test mode's (the same in
  // every run): resumed for the two frames it ran on by as much as the machine drew them, every run another one, and on the CI a long
  // safety car once left every rival home before the yellow flag's part (nobody to stop)
  const sim = (t) => page.evaluate((t) => new Promise(res => { const g = window.__game; g.pause(); g.sim(t, true); g.hud(t);
    requestAnimationFrame(() => requestAnimationFrame(res)); }), t);

  await page.waitForFunction(() => window.__game.quick && window.__game.quick.done, null, { timeout: 240000 });
  T.check('the test mode: a repeatable race', await page.evaluate(() => { window.__game.autoDrive = true; return window.__game.repro && window.__game.repro.seed; }) === +SEME, SEME);   // (the autopilot also to the results, drawn live)
  await sim(30);

  // 1. the safety car out (brought out here for the leader), the field behind it, in again, green at the line. (Out when the player has
  // room: no rival alongside, none less than 8 m ahead and none up to 30 m ahead that the player would catch within 2 s, so the autopilot is
  // not in the middle of a pass that it would finish under the safety car: the warning to give the place back would take the HUD's message
  // and board. Not just none within 30 m ahead: in the train of the first laps that takes over a minute, longer than the wait, and the
  // safety car came out in the middle of a pass. Nor a duel's message on the HUD, nor one about to start: 15 s near the car ahead or behind)
  for (let k = 0; k < 80 && await page.evaluate(() => { const r = window.__game.race, P = r.player;
    return r.cars.some(c => { const d = c.dist - P.dist; return c !== P && !c.finished && d > -8 && d < 30 && (d < 8 || d - 1 < 2 * (P.speed - c.speed) + 3); }) ||
      r.cars.some(c => c.chr && !c.chr.duelOn && c.chr.duel > 12) || /^DVOBOJ/.test(document.getElementById('h-msg').textContent); }); k++) await sim(0.5);
  // (the HUD's message and toast logged as they come, from here on: the autopilot may still pass a car as the field bunches behind the
  // safety car (from the back of the grid the player is often in the train), the warning to give the place back then takes the message,
  // the toast and the board; it is let go here, as on the way to the yellow flag below: the overtaking rule has its own part)
  await page.evaluate(() => { window.__said2 = []; if (!window.__mo) { window.__mo = new MutationObserver((recs) => { for (const r of recs) for (const n of r.addedNodes) { const t = n.textContent; if (t) window.__said2.push(t); } });
    for (const id of ['h-msg', 'toast']) window.__mo.observe(document.getElementById(id), { childList: true, subtree: true }); } });
  await page.evaluate(() => { const r = window.__game.race; r._scOut(r.order.find(c => !c.finished)); });
  await sim(0.5);
  const passed = await page.evaluate(() => { const f = window.__game.race.player.fl; if (!f || !f.owe) return false; f.owe = null; return true; });
  if (passed) await sim(0.1);
  const s1 = Object.assign(await hud(), { passed, said: await page.evaluate(() => window.__said2.slice()) });
  T.check('safety car out: "VARNOSTNI AVTO", the board on the HUD, the car drawn with its light bar flashing', s1.sc === 'out' && [s1.msg, ...s1.said].includes('VARNOSTNI AVTO') && s1.flag === 'on sc:VARNOSTNI AVTO' && s1.scDrawn && [s1.toast, ...s1.said].some(t => /Varnostni avto: ne prehitevaj/.test(t)), JSON.stringify(s1));
  // (what the game tells: its commentator's lines, also when the HUD's message is taken by another at the same moment, e.g. the last lap's)
  await page.evaluate(() => { const C = window.__game.comm, o = C.say; window.__said = []; C.say = function (k) { window.__said.push(k); return o.apply(this, arguments); }; });
  let lampSeen = s1.lamp, s2 = null, inSeen = null;
  for (let k = 0; k < 90; k++) { await sim(2); s2 = await hud(); lampSeen = lampSeen || s2.lamp; if (s2.sc === 'in' && !inSeen) inSeen = s2; if (!s2.sc) break; }
  const said = await page.evaluate(() => window.__said.join());
  T.check('... it goes in ("VARNOSTNI AVTO GRE ...", its lamps off), the race is green again at the line ("ZELENA ZASTAVA!"); the lamps flashed while out',
    !!inSeen && /^on scin:SC GRE S PROGE$/.test(inSeen.flag) && !inSeen.lamp && !s2.sc && !s2.scDrawn && lampSeen && (/ZELENA ZASTAVA/.test(s2.msg) || /(^|,)green(,|$)/.test(said) || s2.phase !== 'racing'), JSON.stringify({ inSeen, s2, said }));

  // 2. a rival stopped 550 m ahead of the player (put there, at the edge of the road away from the racing line): a yellow flag, the marshal's
  // flag, the flag on the HUD in the zone. (Not on the line: after the safety car the field is strung out ahead of the player, and a rival
  // that comes upon the car at racing speed sees it only 22 m ahead (aiDrive) and rams it; the knocks moved it on and started its stop
  // again, and it had not stood the yellow flag's 1 s by the check. The + edge, T.w - 1.5, lies within 2.2 m of the line on Štajerska (rbring)
  // over 63 % of the lap, at this spot nearly always; the other edge is 5 m or more from it)
  await page.evaluate(() => { const r = window.__game.race, P = r.player, T = r.track, c = r.order.filter(o => !o.isPlayer && !o.finished).pop(); if (!c) return;   // (every rival already home: nothing to stop)
    const i = T.idx(P.q.s + 550), off = (T.rl[i] > 0 ? -1 : 1) * (T.w - 1.5); c.place(T.px[i] + T.nx[i] * off, T.pz[i] + T.nz[i] * off, T.hd[i]); if (T.hasElev) c.y = c.py = T.hy[i];
    c.q = T.query(c.x, c.z, i, c.q); c.sPrev = c.q.s; c.dist = P.dist + 550; window.__stop = c; });
  // (the HUD's message and toast logged as they come: the player may cross the line within the same steps, its last lap's message and a
  // toast then take both at once)
  await page.evaluate(() => { window.__said2 = []; if (!window.__mo) { window.__mo = new MutationObserver((recs) => { for (const r of recs) for (const n of r.addedNodes) { const t = n.textContent; if (t) window.__said2.push(t); } });
    for (const id of ['h-msg', 'toast']) window.__mo.observe(document.getElementById(id), { childList: true, subtree: true }); } });
  const hasStop = await page.evaluate(() => !!window.__stop);
  if (hasStop) {
    // (held there until it has stood more than 1.2 s by the race's own measure (fl.stopT; the yellow flag comes after 1 s), at most 10 s:
    // not a fixed 4 s, a rival that still touches it moves it on and starts its stop again)
    for (let k = 0; k < 50; k++) if (await page.evaluate(() => { const c = window.__stop, g = window.__game; c.vx = c.vz = 0; c.locked = true; g.pause(); g.sim(0.2, true); return !!c.fl && c.fl.stopT > 1.2; })) break;
    await sim(0.1);
    const y1 = Object.assign(await hud(), await page.evaluate(() => { const c = window.__stop, P = window.__game.race.player, L = window.__game.race.track.len; return { stopped: c.name, fl: c.fl && { stopT: +c.fl.stopT.toFixed(2), v: +c.fl.v.toFixed(1) }, ahead: Math.round((((c.q.s - P.q.s) % L) + L) % L), said: window.__said2.splice(0) }; }));
    T.check('a car stopped ahead: "RUMENA ZASTAVA" (or another message at the same moment, the rule told), a marshal waving the flag beside the track', y1.yel >= 1 && y1.marshals >= 1 && [y1.msg, y1.toast, ...y1.said].some(t => /RUMENA ZASTAVA/.test(t) || /^Rumena zastava: pred tabo je ustavljen avto/.test(t)), JSON.stringify(y1));
    // (on the way the autopilot may pass a rival that slowed in the zone: the warning then takes the HUD's flag; it is let go here, the
    // overtaking rule has its own part below)
    let y2 = null; for (let k = 0; k < 60; k++) { await page.evaluate(() => { const c = window.__stop, f = window.__game.race.player.fl; c.vx = c.vz = 0; c.locked = true; if (f) f.owe = null; }); await sim(0.25); y2 = await hud(); if (/yel/.test(y2.flag)) break; }
    T.check('... in the zone: the yellow flag on the HUD', /^on yel:RUMENA ZASTAVA$/.test(y2.flag), JSON.stringify(y2));
    await page.evaluate(() => { window.__stop.locked = false; });
  } else T.check('a rival ahead to stop', false, 'none found');

  // 3. overtaking under a yellow flag: the warning with a countdown, then +5 s, and the penalty in the results
  await page.evaluate(() => { const r = window.__game.race, P = r.player, T = r.track, A = r.order.find(c => !c.isPlayer && !c.finished && c.dist > P.dist) || r.order.find(c => !c.isPlayer && !c.finished);
    if (P.fl) { P.fl.owe = null; P.fl.pen = 0; }   // (a clean slate: nothing left over from the yellow flag above)
    window.__A = A; window.__zone = { s: A.q.s + 150, t: 99, car: { fl: { stopT: 99 } } }; r.fl.yel.push(window.__zone);
    window.__put = (d) => { const i = T.idx(A.q.s + d), off = T.rl[i] + 1.5; P.place(T.px[i] + T.nx[i] * off, T.pz[i] + T.nz[i] * off, T.hd[i]); if (T.hasElev) P.y = P.py = T.hy[i];
      P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.dist = A.dist + d; P.vx = A.vx; P.vz = A.vz; P.locked = false; };
    const g = window.__game; g.pause(); window.__put(-14); g.sim(0.1, true); window.__put(9); g.sim(0.05, true); });
  await sim(0.1);
  const p1 = await hud();
  T.check('overtaking under the yellow flag: the countdown on the HUD, the rule told', /^on owe:VRNI MESTO · (9|10)$/.test(p1.flag) && /Spusti ga nazaj pred sabo v 10 sekundah/.test(p1.toast), JSON.stringify(p1));
  // (the place not given back: the car passed is held where it is, as the stopped car above, so that it cannot get past the autopilot
  // again by itself and so take its place back. Held every 0.05 s, not once a second: stood still once, it rolled on for 20 m and more
  // over the next seconds, and on a slow machine (the CI) past the autopilot again: "MESTO VRNJENO" and no penalty)
  const simHeld = (t) => page.evaluate((t) => new Promise(res => { const g = window.__game, A = window.__A; g.pause();
    for (let u = 0; u < t - 1e-9; u += 0.05) { A.vx = A.vz = 0; A.inThr = 0; A.locked = true; g.sim(0.05, true); }
    A.vx = A.vz = 0; A.inThr = 0; g.hud(t); requestAnimationFrame(() => requestAnimationFrame(res)); }), t);
  let p2 = null; for (let k = 0; k < 12; k++) { await simHeld(1); p2 = await hud(); if (p2.pen) break; }
  T.check('... not given back: "KAZEN +5 s"', p2.pen === 5 && /KAZEN \+5 s/.test(p2.msg), JSON.stringify(p2));
  await page.evaluate(() => { const g = window.__game, F = g.race.fl; F.yel = F.yel.filter(y => y !== window.__zone); window.__A.locked = false; g.pause(); for (let k = 0; k < 150 && g.phase === 'racing'; k++) g.sim(2, true); g.resume(); });   // (the made-up zone gone)
  await page.waitForFunction(() => window.__game.screen === 'results', null, { timeout: 120000 });
  const res = await page.evaluate(() => ({ me: document.querySelector('#res-table tr.me').textContent, sub: document.getElementById('res-sub').textContent, pen: window.__game.race.player.fl.pen }));
  T.check('the results: the race time with the penalty (5 s, or more if the autopilot passed under another yellow flag later on)', res.pen >= 5 && res.me.includes('(+' + res.pen + ' s)') && res.sub.includes('s ' + res.pen + ' s kazni'), JSON.stringify(res));

  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
