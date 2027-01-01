// Fuel and the race's laps in the game: the title's line with the laps chosen (S.laps, the track step's cell; 0: the track's usual ones)
// and the fuel; a race at Toskana with fuel: the gauge on the HUD (full, a tick at what it takes to the line), a race of twice the laps: no
// tick at first (a stop needed), the warning on the lap it would not last another, the player driven into the pits (on autopilot): filled
// up (POLNO), the gauge full again. The most laps (ten): the rivals' strategies, the race to the line, its best time kept by itself, not
// over the time of a race of another number of laps. An electric vehicle of the fleet (the JEŽEK E): its battery on the HUD (BATERIJA),
// as heavy full as empty, charged at a stop in the pits (BATERIJA POLNA, the gauge full again).
//   node tests/browser/fuel.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('fuel');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: 'toskana', fuel: 0, laps: 3, weather: 'dry', tod: 'day' }, { width: 390, height: 844 });
  const click = (set, v) => page.evaluate(([set, v]) => document.querySelector(`[data-set="${set}"] button[data-v="${v}"]`).click(), [set, v]);
  const laps = (n) => page.evaluate((n) => { window.__game.S.laps = n; }, n);
  const sub = () => page.evaluate(() => { window.__game.onAction('to-title'); return document.getElementById('title-sub').textContent; });
  // (every text set, from the records: a stretch simulated in one go gives a single callback, by then a later message may have replaced it)
  await page.evaluate(() => { window.__msgs = []; const log = (id) => new MutationObserver((recs) => { for (const r of recs) for (const n of r.addedNodes) { const t = n.textContent; if (t) window.__msgs.push(t); } }).observe(document.getElementById(id), { childList: true, subtree: true }); log('h-msg'); log('toast'); });
  // the autopilot's stretches (g.sim(sec, true)) 2 s at a time; the player stuck or the wrong way out on the circuit put back on the road
  // after each, like a player tapping Na progo (Trki med avti, Simulacija: a rival's knock in the first lap's crowd can turn the player round
  // into the tyre wall after the chicane; the autopilot has no reverse and the race rescues only the rivals; never in the pit lane, where it
  // would undo the stop, nor past the line)
  await page.evaluate(() => { window.__simA = (sec) => { const g = window.__game;
    for (let t = 0; t < sec - 1e-9 && g.race; t += 2) { g.sim(Math.min(2, sec - t), true); const P = g.race && g.race.player; if (P && !P.inPit && !P.finished && (P.stuckT > 3 || P.wrongT > 3)) g.race.rescue(P); } }; });

  // 1. the settings on the title's line
  const t0 = await sub();
  await click('fuel', '1'); const t1 = await sub();
  await laps(1); const t2 = await sub();
  await laps(10); const t3 = await sub();
  await laps(0); const t4 = await sub();
  T.check('the title: fuel and the race\'s laps (3; with fuel; 1, 10; none chosen: the usual 2)', /· 3 krogi ·/.test(t0) && !/gorivo/.test(t0) && / · gorivo$/.test(t1) && /· 1 krog ·/.test(t2) && /· 10 krogov ·/.test(t3) && /· 2 kroga ·/.test(t4), JSON.stringify([t0, t1, t2, t3, t4]));

  // 2. a race of the usual length with fuel: the gauge full, the tick at what it takes to the line
  await laps(3);
  await startTrack(page, 'toskana');
  await page.evaluate(() => { const g = window.__game; g.pause(); __simA(12); g.hud(); });
  const f1 = await page.evaluate(() => { const E = document.getElementById('h-fuel'), b = E.querySelector('b'), P = window.__game.race.player;
    return { shown: getComputedStyle(E).display !== 'none', text: E.textContent, tick: b ? parseFloat(b.style.left) : null, fuel: P.fuel, laps: window.__game.race.laps, tank: P.tankKg, strat: !!window.__game.race.strat }; });
  T.check('a race with fuel: the gauge on the HUD (GORIVO 9x %), a tick at what it takes to the line (about three quarters of the tank); no strategies in a race of the usual length', f1.shown && /^GORIVO 9\d%$/.test(f1.text) && f1.tick > 55 && f1.tick < 90 && f1.laps === 3 && f1.tank > 0 && !f1.strat, JSON.stringify(f1));

  // 3. a long race: no tick at first (it will not reach the line on one tank); the warning; in the pits (on autopilot): filled up
  await page.evaluate(() => window.__game.onAction('to-title')); await laps(6);
  await startTrack(page, 'toskana');
  await page.evaluate(() => { const g = window.__game; g.pause(); __simA(12); g.hud(); });
  const f2 = await page.evaluate(() => ({ laps: window.__game.race.laps, tick: !!document.querySelector('#h-fuel b') }));
  const w = await page.evaluate(async () => { const g = window.__game, P = g.race.player; g.pause();
    for (let k = 0; k < 60 && !window.__msgs.some(m => /Malo goriva/.test(m)); k++) { __simA(4); g.hud(); await null; }   // (await: the message log's observer is told)
    return { fuel: P.fuel, lap: P.lap, warned: window.__msgs.some(m => /Malo goriva/.test(m)) }; });
  const pit = await page.evaluate(async () => { const g = window.__game, P = g.race.player; let done = false, low = 1;
    // (most of the field comes in on the same lap: a car knocked across the crowded lane is pushed straight by the marshals, the player's too)
    for (let k = 0; k < 2400 && !done; k++) { P.pitWant = true; __simA(0.25); low = Math.min(low, P.fuel); done = P.fuel > 0.99 && !P.inPit && low < 0.5; }
    P.pitWant = false; g.hud(); await null;
    return { done, fuel: P.fuel, low, gauge: document.getElementById('h-fuel').textContent, msg: window.__msgs.filter(m => /POLNO/.test(m)),
      at: done ? undefined : { lap: P.lap, fin: P.finished, inPit: P.inPit, pit: P.pitState, v: +P.speed.toFixed(1), stuck: +(P.stuckT || 0).toFixed(1), wrong: +(P.wrongT || 0).toFixed(1), state: g.race.state, phase: g.phase, red: g.race.fl && g.race.fl.red ? g.race.fl.red.st : null } }; });   // (where it stands, when it did not get the stop)
  T.check('a long race (6 laps): no tick at first; the warning on the lap it would not last another (Malo goriva)', f2.laps === 6 && !f2.tick && w.warned && w.fuel > 0.05 && w.fuel < 0.45, JSON.stringify({ f2, w }));
  T.check('in the pits: filled up (new slicks · POLNO), the gauge full again', pit.done && pit.fuel > 0.99 && /^GORIVO 100%/.test(pit.gauge) && pit.msg.some(m => /(SUHE|MEHKE|SREDNJE|TRDE) GUME( · POPRAVLJENO)? · POLNO/.test(m)), JSON.stringify(pit));
  await page.evaluate(() => { const g = window.__game; g.resume(); g.onAction('to-title'); });

  // 4. ten laps: the rivals' strategies; to the line
  await click('fuel', '0'); await laps(10);
  const rec0 = await page.evaluate(() => { const r = JSON.parse(localStorage.getItem('tdgp-records') || '{}'); return (r.tracks || {})['toskana@cs'] || null; });
  await page.evaluate(() => { window.__msgs.length = 0; });
  await startTrack(page, 'toskana');
  const st0 = await page.evaluate(() => { const r = window.__game.race; return { laps: r.laps, strat: !!r.strat, plans: r.cars.filter(c => !c.isPlayer).map(c => c.st && c.st.p ? c.st.p.seq + '@' + c.st.p.at.join(',') : null), told: window.__msgs.filter(m => /^Dolga dirka: /.test(m)) }; });
  await page.evaluate(async () => { const g = window.__game; g.pause();
    for (let k = 0; k < 400; k++) { __simA(10); if (g.phase === 'done') break;   // (the results up: no resume, it would close them)
      g.resume(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); g.pause(); }
    if (g.phase !== 'done') g.resume(); });
  await page.waitForFunction(() => window.__game.screen === 'results', null, { timeout: 180000 });
  // (the rivals' strategies: told at the start; on the results every car's stops and the sets it ran, 'S → M → H', with the key)
  const lt = await page.evaluate(() => { const R = document.getElementById('res-laps'), E = R.querySelector('table.laps') || R, rows = [...E.querySelectorAll('tbody tr')];   // (the laps table: the pit stops' own table below it)
    return { head: [...E.querySelectorAll('thead th')].map(t => t.textContent).pop(), cells: rows.map(tr => tr.lastElementChild.textContent), chips: rows.map(tr => [...tr.lastElementChild.querySelectorAll('b.tset')].map(b => b.className)), key: (R.querySelector('.ltab-k') || {}).textContent }; });
  const okCell = (t, ch) => { const m = /^(\d+) · ([SMHW](?: → [SMHW])*)$/.exec(t); return !!m && m[2].split(' → ').length === +m[1] + 1 && ch.length === +m[1] + 1 && ch.every((k, i) => k === 'tset t' + m[2].split(' → ')[i]); };
  T.check('ten laps, a strategy race: every rival with a plan of 1 or 2 stops, told at the start (Dolga dirka: …); on the results every car\'s stops and sets (e.g. 2 · M → H → S, chips in the compounds\' colours) under Postanki · gume, the key below',
    st0.laps === 10 && st0.strat && st0.plans.every(p => /^[SMH]{2,3}@\d+(,\d+)?$/.test(p)) && st0.told.length === 1 && lt.head === 'Postanki · gume' && lt.cells.length === st0.plans.length + 1 && lt.cells.every((t, i) => okCell(t, lt.chips[i])) && lt.cells.some(t => /^[12] · /.test(t)) && lt.key === 'Gume: S mehke, M srednje, H trde, W dežne.',
    JSON.stringify({ st0, cells: lt.cells, head: lt.head, key: lt.key }));
  const rec1 = await page.evaluate(() => (JSON.parse(localStorage.getItem('tdgp-records') || '{}').tracks || {})['toskana@cs'] || null);
  const b0 = rec0 && rec0.bestRun || {}, b1 = rec1 && rec1.bestRun || {};
  T.check('to the line: the lap record counts, the best place too; the race\'s time kept as the one of ten laps, the times of other numbers of laps and the best race of the usual length as they were', rec1 && rec1.bestLap > 0 && b1[10] > rec1.bestLap * 9 && Object.keys(b1).every(k => k === '10' || b1[k] === b0[k]) && (rec0 ? rec1.bestRace === rec0.bestRace : !rec1.bestRace) && rec1.bestPos > 0 && (!rec0 || !rec0.bestPos || rec1.bestPos <= rec0.bestPos), JSON.stringify({ rec0, rec1 }));

  // 5. the JEŽEK E (electric, js/cars/jezek.js) in a race with fuel: BATERIJA on the HUD, its battery 0 kg; in the pits it is charged
  await page.evaluate(() => { window.__game.S.car = Core.MODELS.findIndex(m => m.id === 'jezek'); window.__msgs.length = 0; });
  await click('fuel', '1'); await laps(3);
  await startTrack(page, 'toskana');
  await page.evaluate(() => { const g = window.__game; g.pause(); __simA(12); g.hud(); });
  const e1 = await page.evaluate(() => { const P = window.__game.race.player; return { car: P.m.id, text: document.getElementById('h-fuel').textContent, fuel: +P.fuel.toFixed(3), tank: P.tankKg, kg: P.fuelKg }; });
  const e2 = await page.evaluate(async () => { const g = window.__game, P = g.race.player; let done = false, low = 1; g.pause();
    for (let k = 0; k < 2400 && !done; k++) { P.pitWant = true; __simA(0.25); low = Math.min(low, P.fuel); done = P.fuel > 0.99 && !P.inPit && low < 0.97; }
    P.pitWant = false; g.hud(); await null;
    const out = { done, fuel: +P.fuel.toFixed(3), low: +low.toFixed(3), gauge: document.getElementById('h-fuel').textContent, msg: window.__msgs.filter(m => /BATERIJA POLNA|POLNO/.test(m)), kg: P.fuelKg };
    g.resume(); return out; });
  T.check('an electric vehicle of the fleet (JEŽEK E): BATERIJA 9x % on the HUD, its battery 0 kg; in the pits charged: the gauge at 100 % again, "… GUME · BATERIJA POLNA" (never POLNO, the tank\'s word)',
    e1.car === 'jezek' && /^BATERIJA (9\d|100)%$/.test(e1.text) && e1.tank === 0 && e1.kg === 0 && e2.done && e2.fuel > 0.99 && /^BATERIJA 100%/.test(e2.gauge) && e2.kg === 0 &&
    e2.msg.some(m => /GUME( · POPRAVLJENO)? · BATERIJA POLNA$/.test(m)) && !e2.msg.some(m => /POLNO/.test(m)), JSON.stringify({ e1, e2 }));
  await page.evaluate(() => window.__game.onAction('to-title'));

  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
