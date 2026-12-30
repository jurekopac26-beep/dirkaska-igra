// The red flag in the game (Bathurst, Avstralija: the race stopped by hand after 50 s, the player on the red flag's autopilot; the queue
// in the pit lane): the message (RDEČA ZASTAVA, red), the first time a toast, the team radio and the commentator ('red'); the flag on the
// HUD, the autopilot's bar (AVTOPILOT · RDEČA ZASTAVA: the km to the pits, the place in the queue once standing in it, the count to the
// restart, behind the safety car; its line only ever filling within each part) and the autopilot's sign on the touch controls; slowly in
// (RED.v), into the pit lane and standing in the queue, the crew staying in the garage (no stop), the pit exit's light red; meanwhile no
// duels, places, gaps, other cars' pit stops nor the places' racing lines told, and the lap on the autopilot no clean lap.
// Posnetek do sem in the queue: the replay has the red flag where it was out and none before it, and the race goes on with the red flag
// as it was (and the race's own pit state for the crew, not the replay's). The hold (PONOVNI ŠTART ČEZ 7 s), the restart
// (PONOVNI ŠTART, the radio, the commentator 'redGo', the safety car's board, the exit's light green), the hand-back once out of the lane
// (VOZIŠ TI!: the bar and the sign gone), the safety car in and green at the line. The green flag to the player leading, over the line in
// drawn frames as in the game: its message shown, the new lap's own (ZADNJI KROG!) only after it; no page errors.
//   node tests/browser/redflag.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('the red flag (bathurst)');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'low', shadows: 0, camera: 'chase', track: 'bathurst', weather: 'dry', length: 'long', radio: 1 }, { width: 640, height: 360 }, { seed: 7 });
  await startTrack(page, 'bathurst');
  // the race's state and the HUD's
  const st = () => page.evaluate(() => { const g = window.__game, r = g.race, P = r.player, F = r.fl, R = F && F.red, el = (id) => document.getElementById(id), H = el('h-pit'), C = Render.crew;
    return { t: +r.time.toFixed(1), red: R ? R.st : '-', sc: F && F.sc ? F.sc.state + (F.sc.red ? 'R' : '') : '-', rq: !!(P.fl && P.fl.rq), inPit: !!P.inPit, v: +P.speed.toFixed(1),
      flag: el('h-flag').className + ':' + el('h-flag').textContent, pit: H.className, title: H.children[0].textContent, label: H.children[1].textContent, bar: parseFloat(H.lastElementChild.firstElementChild.style.width) || 0,
      msg: el('h-msg').className + ':' + el('h-msg').textContent, ap: el('touch').classList.contains('ap'), crew: C ? C.mode : '-', exit: C && C.exit ? C.exit.key || '' : '-', phase: g.phase }; });
  // step the race (paused, the player on the game's autopilot as given: the red flag's own drives it), then two drawn frames
  const sim = (t) => page.evaluate((t) => new Promise(res => { const g = window.__game; g.pause(); g.sim(t, true); g.resume();
    requestAnimationFrame(() => requestAnimationFrame(() => { g.pause(); res(); })); }), t);
  await sim(50);
  // what the game tells from here on: the commentator's keys, the HUD's messages, the toasts and the team radio as they come
  await page.evaluate(() => { const C = window.__game.comm, o = C.say; window.__said = []; C.say = function (k) { window.__said.push(k); return o.apply(this, arguments); };
    window.__told = []; const last = {};   // (each one once as it comes: a toast held over the pause comes back as the race goes on)
    for (const id of ['h-msg', 'toast', 'h-teamradio']) new MutationObserver(() => { const e = document.getElementById(id), t = id === 'h-teamradio' ? e.lastElementChild.textContent : e.textContent; if (t && last[id] !== t) { last[id] = t; window.__told.push(id + ': ' + t); } })
      .observe(document.getElementById(id), { childList: true, subtree: true, characterData: true }); });
  const told = () => page.evaluate(() => window.__told.splice(0));
  const said = () => page.evaluate(() => window.__said.splice(0));

  // 1. the red flag out (for the leader's lap)
  const red0 = await page.evaluate(() => { const r = window.__game.race; r._redOut([r.order[0]]); window.__R0 = r.fl.red; return { t: r.time, pit: r.fl.red.pit }; });
  await sim(0.5);
  const s1 = await st(), t1 = await told(), k1 = await said();
  T.check('the red flag out: RDEČA ZASTAVA (red), the flag on the HUD, the autopilot\'s bar (AVTOPILOT · RDEČA ZASTAVA, the km to the pits) and sign, the toast, the team radio, the commentator',
    red0.pit && s1.rq && s1.msg === 'show warn:RDEČA ZASTAVA' && s1.flag === 'on red:RDEČA ZASTAVA' && /\bred\b/.test(s1.pit) && /\bon\b/.test(s1.pit) && s1.title === 'AVTOPILOT · RDEČA ZASTAVA' && /^Do boksov: \d+,\d km$/.test(s1.label) && s1.ap &&
    t1.some(x => /^toast: Rdeča zastava: dirka je prekinjena\. Avtopilot te počasi pripelje v bokse/.test(x)) && t1.includes('h-teamradio: Rdeča zastava! Počasi v bokse, za avtom pred tabo.') && k1.includes('red'),
    JSON.stringify({ s1, t1, k1 }));

  // 2. the way in: slowly, into the pit lane, standing in the queue; the bar; the crew; the exit's light; nothing else told
  const BAD = ['pressure', 'duel', 'gapBehind', 'gapAhead', 'gain', 'lose', 'chat'];
  let s = s1, vMax = 0, mono = true, prev = null, rp = null, queued = null, kinds = [], crews = new Set(), keys = [], noise = [], toldIn = [];
  // (a second's steps on the way, a quarter's once slowing in the lane: standing in the queue lasts only until the last car behind is in
  // (3 s here; on the CI the field came in in another order, shorter) and one step of a second went from the way in straight into the hold)
  for (let k = 0; k < 400 && s.red === 'in'; k++) {
    await sim(s.inPit && s.v < 10 ? 0.25 : 1); s = await st();
    if (!s.inPit && s.t > red0.t + 6) vMax = Math.max(vMax, s.v);
    const kind = s.label.replace(/[:\d].*$/, '').trim();
    if (kinds[kinds.length - 1] !== kind) kinds.push(kind); else if (prev && s.bar < prev.bar - 0.01) mono = false;
    prev = s; crews.add(s.crew); keys.push(s.exit);
    const k2 = await said(); noise.push(...k2.filter(x => BAD.includes(x) || /^place:/.test(x)));
    toldIn.push(...await told());
    // standing in the queue: Posnetek do sem there (the replay of the race so far), then back into the race
    // (taken once the car stands: the label can come up a quarter before, the car still crawling in at 0.6 m/s, CI 27. 11.)
    if (!rp && kind === 'V vrsti' && s.red === 'in' && s.v < 0.6) {
      queued = s;
      rp = await page.evaluate(async (t0) => {
        const g = window.__game, r = g.race, fr = () => new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res)));
        g.onAction('rp-here'); await fr();
        const o = { on: !!g.replay };
        g.rpSeek(t0 + 20); await fr(); o.during = r.fl.red ? r.fl.red.st : null; o.own = r.fl.red !== window.__R0;
        g.rpSeek(t0 - 5); await fr(); o.before = r.fl.red ? r.fl.red.st : null;
        g.onAction('rp-race'); await fr(); o.back = r.fl.red === window.__R0 ? r.fl.red.st : null; o.left = !g.replay; o.pitPosed = !!g.rpPit.cur;
        return o;
      }, red0.t);
    }
  }
  T.check(`... slowly in (at most RED.v, 36 m/s, from 6 s on), into the pit lane, standing in the queue: the bar's place in it (V vrsti: m/n)`,
    vMax > 30 && vMax < 38 && !!queued && queued.inPit && queued.v < 0.6 && /^V vrsti: (\d+)\/(\d+)$/.test(queued.label) && +queued.label.match(/(\d+)\/(\d+)/)[1] <= +queued.label.match(/(\d+)\/(\d+)/)[2],
    JSON.stringify({ vMax, queued }));
  T.check('... the bar: the km to the pits, the place in the queue, the count to the restart; its line only ever filling within each part', mono && kinds.join() === 'Do boksov,V vrsti,Ponovni štart čez', kinds.join(' > '));
  T.check('... the crew stays in the garage all through (a drive through the lane in the queue: no stop), the pit exit\'s light red while the field is held', crews.size === 1 && crews.has('home') && keys.slice(-3).every(x => x[0] === 'r'),
    `crew ${[...crews].join()}, the light ${keys.slice(-3).join()}`);
  T.check('... meanwhile no duels, places, gaps nor the places\' racing lines told, nor other cars\' pit stops on the HUD; the lap on the autopilot no clean lap of the player\'s', !noise.length && !toldIn.some(x => /V BOKSIH|DVOBOJ|Čist krog/.test(x)), JSON.stringify({ noise, told: toldIn }));
  T.check('Posnetek do sem in the queue: the replay\'s own red flag where it was out, none before it; back in the race with its red flag as it was (and the race\'s own pit state for the crew)', !!rp && rp.on && rp.during === 'in' && rp.own && rp.before === null && rp.back === 'in' && rp.left && !rp.pitPosed,
    JSON.stringify(rp));

  // 3. the hold: all in, the track cleared
  const s3 = s, t3 = toldIn.slice(-6).concat(await told());
  T.check('the hold: PONOVNI ŠTART ČEZ 7 s, the bar counts down to the restart; standing in the lane', s3.red === 'hold' && t3.includes('h-msg: PONOVNI ŠTART ČEZ 7 s') && /^Ponovni štart čez [1-7] s$/.test(s3.label) && s3.inPit && s3.v < 0.6 && s3.flag === 'on red:RDEČA ZASTAVA',
    JSON.stringify({ s3, t3 }));

  // 4. the restart behind the safety car; the hand-back once out of the lane
  let go = null, back = null, toldGo = [], saidGo = [];
  for (let k = 0; k < 80 && !back; k++) {
    await sim(0.5); s = await st(); toldGo.push(...await told()); saidGo.push(...await said());
    if (s.red === 'go' && !go) { await sim(1); go = await st(); }
    // (let go by the queue in the last step of the chunk: the game's hand-back (redCtl: VOZIŠ TI!, the autopilot's bar and sign off) comes in the next step,
    // so one more quarter second before the state is taken; GitHub 2. 12., bar and sign still on at the first look)
    if (go && !s.rq) { await sim(0.25); toldGo.push(...await told()); saidGo.push(...await said()); back = await st(); }
  }
  T.check('the restart: PONOVNI ŠTART, the team radio, the commentator; the safety car\'s board on the HUD, the bar behind it, the exit\'s light green', !!go && toldGo.includes('h-msg: PONOVNI ŠTART') && toldGo.includes('h-teamradio: Ponovni štart za varnostnim avtom. Ogrej gume.') && saidGo.includes('redGo') &&
    go.flag === 'on sc:VARNOSTNI AVTO' && go.label === 'Za varnostnim avtom' && go.exit[0] === 'g', JSON.stringify({ go, toldGo, saidGo }));
  T.check('... the hand-back out of the lane: VOZIŠ TI!, the bar and the autopilot\'s sign gone', !!back && !back.inPit && toldGo.includes('h-msg: VOZIŠ TI!') && !/\bon\b/.test(back.pit) && !back.ap, JSON.stringify(back));

  // 5. on: the game's autopilot drives (the steps' own inputs are digital); the safety car in, green at the line
  await page.evaluate(() => { window.__game.autoDrive = true; });
  let s5 = s, toldEnd = [];
  for (let k = 0; k < 120 && (s5.red !== '-' || s5.sc !== '-') && s5.phase === 'racing'; k++) { await sim(2); s5 = await st(); toldEnd.push(...await told()); }
  T.check('... the safety car in, green at the line: the red flag over', s5.red === '-' && s5.sc === '-' && (toldEnd.includes('h-msg: ZELENA ZASTAVA!') || s5.phase !== 'racing'), JSON.stringify({ s5, told: toldEnd }));

  // 6. the green flag to the player leading: it comes in the very step that begins the player's new lap, and that lap's own message (ZADNJI KROG!,
  // BOKSI V TEM KROGU) came in the same drawn frame's HUD, over ZELENA ZASTAVA! before it was ever seen. (Part 5 has the player leading only
  // in some runs, and the line then nearly always in its steps, without the HUD: it failed when a drawn frame had it, GitHub 27. 12.) So here every
  // time: the player put 40 m before the line, ahead of the field, the safety car just gone, the last lap to begin there; drawn frames only
  const g6 = await page.evaluate(() => new Promise(res => {
    const g = window.__game, r = g.race, P = r.player, Tr = r.track, lap = r.order[0].lap, i = Tr.idx(Tr.len - 40), e = document.getElementById('h-msg');
    P.place(Tr.px[i] + Tr.nx[i] * Tr.rl[i], Tr.pz[i] + Tr.nz[i] * Tr.rl[i], Tr.hd[i]); if (Tr.hasElev) P.y = P.py = Tr.hy[i]; P.roadY = P.y;
    P.q = Tr.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.lap = lap; P.dist = lap * Tr.len - (Tr.len - P.q.s); P.speed = 30; P.vx = Math.cos(P.h) * 30; P.vz = Math.sin(P.h) * 30;
    r.laps = lap + 1; r.fl.sc = { car: null, state: 'gone', t: 0, lap0: lap };
    const out = { lap, phase: g.phase, green: null, frames: 0, seen: [] };   // (seen: the message at the end of each drawn frame from the green on, n: in how many)
    const f = () => { out.frames++; const t = +r.time.toFixed(2); if (!out.green && !r.fl.sc) out.green = { t, lap: P.lap, lead: r.order[0] === P };
      if (out.green) { const l = out.seen[out.seen.length - 1]; if (l && l.m === e.textContent) l.n++; else out.seen.push({ m: e.textContent, t, n: 1 }); }
      if (out.frames > 900 || (out.green && t > out.green.t + 5)) { g.pause(); res(out); } else requestAnimationFrame(f); };
    g.resume(); requestAnimationFrame(f); }));
  // (1.8 s of it: at least 18 drawn frames, as one counts for at most 0.1 s; in frames, as on a slow machine the race runs slower than the clock)
  T.check('the green flag to the player leading, in the step that begins its last lap (drawn frames only): ZELENA ZASTAVA! at once and for its time, ZADNJI KROG! only then',
    !!g6.green && g6.green.lap === g6.lap + 1 && g6.green.lead && !!g6.seen[0] && g6.seen[0].m === 'ZELENA ZASTAVA!' && g6.seen[0].n >= 15 && g6.seen.some(x => x.m === 'ZADNJI KROG!'), JSON.stringify(g6));

  // 7. a car stopped on the road behind another, far from its place in the queue: the bar says the km to the pits, not "V vrsti" yet (it came up
  // there once the car stood for a moment behind one ahead, 2/22 at 49.9 s, and stayed so all the way in; part 2 failed on it, GitHub 30. 12.)
  // (a new race: in the one above the field may be over the line by now)
  await startTrack(page, 'bathurst'); await page.evaluate(() => { window.__game.autoDrive = false; }); await sim(20);
  const g7 = await page.evaluate(() => new Promise(res => {
    const g = window.__game, r = g.race, P = r.player, Tr = r.track, o = r.cars.find(c => c !== P && c.fl && !c.finished && !c.inPit && !(c.wreck && c.wreck.dnf)), lap = r.order[0].lap;
    const put = (c, s) => { const i = Tr.idx(s); c.place(Tr.px[i] + Tr.nx[i] * Tr.rl[i], Tr.pz[i] + Tr.nz[i] * Tr.rl[i], Tr.hd[i]); if (Tr.hasElev) c.y = c.py = Tr.hy[i]; c.roadY = c.y;
      c.q = Tr.query(c.x, c.z, i, c.q); c.sPrev = c.q.s; c.lap = lap; c.dist = lap * Tr.len + c.q.s; c.speed = c.vx = c.vz = 0; };
    g.autoDrive = false; r.laps = lap + 6; r.fl.sc = null; const s0 = Tr.len * 0.4; put(P, s0); put(o, s0 + (P.m.len + o.m.len) / 2 + 1.5);
    r._redOut([r.order[0]]);
    const out = { frames: 0, stood: 0, labels: [] };
    const f = () => { out.frames++; const l = document.getElementById('h-pit').children[1].textContent; if (P.fl.rh && P.fl.rT == null && P.speed < 0.6 && !P.inPit) out.stood++;
      if (out.labels[out.labels.length - 1] !== l) out.labels.push(l); if (out.frames > 12) { g.pause(); res(out); } else requestAnimationFrame(f); };
    g.resume(); requestAnimationFrame(f); }));
  T.check('stopped on the road behind a car on the way in: Do boksov, not V vrsti yet', g7.stood > 0 && g7.labels.some(l => /^Do boksov/.test(l)) && !g7.labels.some(l => /^V vrsti/.test(l)), JSON.stringify(g7));

  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
