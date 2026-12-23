// The team radio and the strategy in the game (Nastavitve · Radio ekipe, on by default; Quezaltepeque, the player on autopilot): every car's own
// tyres (Car.kt) do not last three laps there, the engineer calls the stop; on the car's set (as in a race with a friend) at the line the
// engineer's message in the box at the top of the HUD with the radio's click: the gaps to the cars ahead and behind, on the last lap
// "Zadnji krog!"; in a race with fuel (6 laps) the window for the stop, on the lap it must be made BOKSI V TEM KROGU with the place the stop
// gives, after the stop the place; the pause menu's strategy (fuel, what a stop costs, the place after it); the tyres for the next stop
// chosen while driving (the T key: Samodejno, Mehke, Srednje, Trde in turn; the pause menu's Gume v boksih follows; no tyre button on the
// HUD); in English; switched off: no radio. The box: right
// under the map (or under what shows above it in that column), the map's width (its text wrapped), upright and on its side.
//   node tests/browser/radio.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('team radio and strategy');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: 'quezaltepeque', weather: 'dry', radio: 1, damage: 0 }, { width: 390, height: 844 }, { seed: 13 });
  const setUp = () => page.evaluate(() => { window.__clicks = 0; if (!Sfx.radio.__t) { const o = Sfx.radio; Sfx.radio = function () { window.__clicks++; return o.apply(this, arguments); }; Sfx.radio.__t = 1; }
    window.__msgs = []; if (!window.__mo) { window.__mo = new MutationObserver((recs) => { for (const r of recs) for (const n of r.addedNodes) { const t = n.textContent; if (t) window.__msgs.push(t); } }); window.__mo.observe(document.getElementById('h-msg'), { childList: true, subtree: true }); } });
  // on, two seconds at a time (paused, on autopilot), two drawn frames after each (the radio speaks from the HUD's frames), until fn (it may
  // also steer the test: the player's way into the pits). Stuck or the wrong way out on the circuit: back on the road, like a player tapping
  // Na progo (Trki med avti, Simulacija: a rival's knock in the first laps' crowd can turn the player round into the tyre wall after the
  // chicane; the autopilot has no reverse and the race rescues only the rivals; never in the pit lane: that would undo the stop)
  const until = (fn, max) => page.evaluate(async ([src, max]) => { const g = window.__game, f = new Function('g', 'return (' + src + ')(g)');
    for (let k = 0; k < max; k++) { if (f(g)) return true; g.pause(); g.sim(2, true); const P = g.race.player; if (!P.inPit && !P.finished && (P.stuckT > 3 || P.wrongT > 3)) g.race.rescue(P); g.resume(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }
    return !!f(g); }, [fn.toString(), max || 200]);
  const radio = () => page.evaluate(() => { const g = window.__game, el = document.getElementById('h-teamradio'); return { log: g.teamRadio.log, on: el.classList.contains('on'), text: el.lastElementChild.textContent, clicks: window.__clicks, lap: g.race.player.lap, laps: g.race.laps }; });
  // a message said in a HUD frame shows in the next one: wait for the box (a few drawn frames; on a slow machine the say can fall on the
  // last frame until() draws)
  const shown = () => page.waitForFunction(() => document.getElementById('h-teamradio').classList.contains('on'), null, { timeout: 10000, polling: 'raf' }).catch(() => {});
  const lang = (l) => page.evaluate((l) => { const g = window.__game; g.pause(); g.onAction('to-settings'); document.querySelector(`[data-set="lang"] button[data-v="${l}"]`).click(); g.onAction('settings-done'); g.resume(); }, l);

  // 1. three laps. Every car with its own tyres (Car.kt, worn as the KOLIBRI's since 1. 11. 2026): on Quezaltepeque they do not last three laps,
  // at the second lap's line the engineer calls the stop. Then the race again on the car's set (Car.kt off, as in a race with a friend: the
  // usual wear, no stop): at the second lap's line the gaps (the box at the top, its click)
  await startTrack(page, 'quezaltepeque');
  await setUp();
  const kt0 = await page.evaluate(() => !!window.__game.race.player.kt);
  await until((g) => g.race.player.lap >= 2 && g.teamRadio.log.length > 0, 60);
  const r0 = await radio();
  T.check('every car with its own tyres (Car.kt): on Quezaltepeque they do not last three laps, at the second lap\'s line "Gume ne bodo zdržale do cilja. Boksi v tem krogu!" with the place the stop gives',
    kt0 && /^Gume ne bodo zdržale do cilja\. Boksi v tem krogu! Po postanku boš (\d+\., .+ bo \d+,\d s pred tabo|še vedno prvi)\. Dobiš (mehke|srednje|trde) gume\.$/.test(r0.log[0]), JSON.stringify({ kt0, r0 }));
  await page.evaluate(() => window.__game.onAction('to-title'));
  await startTrack(page, 'quezaltepeque');
  await setUp();
  await page.evaluate(() => { window.__game.race.player.kt = null; });   // (the set: the usual wear)
  await until((g) => g.race.player.lap >= 2 && g.teamRadio.log.length > 0, 60);
  await shown();
  const r1 = await radio(), gapRe = /^(.+ je \d+,\d s pred tabo(, .+ \d+,\d s za tabo)?\.|Vodiš(, .+ je \d+,\d s za tabo)?\.)$/;
  T.check('at the line: the engineer on the radio (the box at the top, its click), the gaps to the cars ahead and behind ("... je 1,2 s pred tabo, ... 0,8 s za tabo.")',
    r1.laps === 3 && r1.on && r1.log.length === 1 && gapRe.test(r1.log[0]) && r1.text === r1.log[0] && r1.clicks === 1, JSON.stringify(r1));
  // the box under the map, its width (two drawn frames: the column laid out; its 0.2 s fade-in, 3 px from above, over: and the fade-in of
  // what shows above it in the column, the message's, too. On a busy machine 300 ms are not always enough: their animations waited for
  // until they are finished, then two frames more), upright, then on its side, then upright again. The race runs on meanwhile: a message
  // that shows in those two frames slides in from 3 px above (its fade-in just started: the gap read up to 3 px too big), so the box is read
  // in a frame with nothing in the column moving, else waited for again
  const rbox = () => page.evaluate(() => new Promise(res => { let tries = 0; const go = () => setTimeout(async () => {
    const col = ['h-teamradio', 'h-tower', 'h-pit', 'h-react', 'h-msg', 'h-wreck'].map(id => document.getElementById(id)).filter(Boolean);
    const moving = () => col.flatMap(x => x.getAnimations()).filter(a => a.playState === 'running');
    for (let k = 0; k < 5; k++) { const a = moving(); if (!a.length) break; await Promise.race([Promise.all(a.map(x => x.finished.catch(() => { }))), new Promise(r => setTimeout(r, 2000))]); }
    requestAnimationFrame(() => requestAnimationFrame(() => {
    if (moving().length && ++tries < 10) { go(); return; }
    const e = document.getElementById('h-teamradio'), cs = getComputedStyle(e), r = e.getBoundingClientRect(), m = document.getElementById('h-map').getBoundingClientRect();
    const above = ['h-tower', 'h-pit', 'h-react', 'h-msg', 'h-wreck'].map(id => document.getElementById(id)).filter(x => x && getComputedStyle(x).visibility === 'visible' && getComputedStyle(x).display !== 'none' && x.getClientRects().length)
      .map(x => x.getBoundingClientRect()).filter(q => q.height > 0 && q.left < m.right - 1 && q.right > m.left + 1 && q.bottom <= r.top + 1).map(q => q.bottom);   // (what is over it in the column under the map: upright the tower first, when shown)
    res({ on: e.classList.contains('on'), vis: cs.visibility, dl: +(r.left - m.left).toFixed(1), dr: +(r.right - m.right).toFixed(1), gap: +(r.top - Math.max(m.bottom, ...above)).toFixed(1), fs: parseFloat(cs.fontSize), lines: Math.round((r.height - 9) / parseFloat(cs.lineHeight)), w: innerWidth, h: innerHeight, tries }); })); }, 300); go(); }));
  const b1 = await rbox(); await page.setViewportSize({ width: 844, height: 390 }); const b2 = await rbox(); await page.setViewportSize({ width: 390, height: 844 }); await rbox();
  T.check('the radio\'s box right under the map with the map\'s width (±1 px; upright under the tower when it is shown), its text wrapped and readable (at least 9 px), upright and on its side',
    [b1, b2].every(b => b.on && b.vis === 'visible' && Math.abs(b.dl) <= 1 && Math.abs(b.dr) <= 1 && b.gap >= 2 && b.gap <= 6 && b.fs >= 9 && b.lines >= 2) && b1.h > b1.w && b2.w > b2.h, JSON.stringify({ b1, b2 }));

  // 2. the pause menu: the strategy as it stands (no fuel: the tyres, what a stop now costs, the place after it)
  const ps = await page.evaluate(() => { const g = window.__game; g.pause(); const el = document.getElementById('pause-strat'), t = el.textContent, on = !el.classList.contains('off'); g.resume(); return { t, on }; });
  T.check('the pause menu: the strategy (the tyres, what a stop now costs and the place after it)', ps.on && /^Gume: \d+ %\. Postanek zdaj stane okoli \d+ s, po njem bi bil \d+\.$/.test(ps.t), JSON.stringify(ps));

  // 3. the tyres for the next stop while driving: the T key (Samodejno, Mehke, Srednje, Trde in turn, told in a toast); the player's car, the
  // pause menu's Gume v boksih and the setting follow; no tyre button on the HUD (nothing on it is tapped)
  const ty = await page.evaluate(() => { const g = window.__game, out = [];
    const st = () => { const b = document.querySelector('[data-set="pitCmp"] button.sel'); return { car: g.race.player.pitCmp, sel: b ? b.dataset.v : '', toast: document.getElementById('toast').textContent }; };
    out.push(st()); for (let k = 0; k < 4; k++) { window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyT' })); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyT' })); out.push(st()); }
    return { out, stored: JSON.parse(localStorage.getItem('tdgp-settings')).pitCmp, btn: !!document.getElementById('btn-tyre') }; });
  T.check('the tyres for the next stop while driving: the T key, Samodejno, Mehke, Srednje, Trde in turn, back to Samodejno ("Gume za postanek: Trde"); the car, the pause menu\'s Gume v boksih and the setting follow; no tyre button',
    ty.out.map(x => x.car).join() === 'auto,S,M,H,auto' && ty.out.every(x => x.sel === x.car) && ty.out[3].toast === 'Gume za postanek: Trde' && ty.stored === 'auto' && !ty.btn, JSON.stringify(ty));

  // 4. in English, at the last lap's line: "Last lap! ... is 1.2 s ahead of you"
  await lang('en');
  await until((g) => g.race.player.lap >= 3 && g.teamRadio.log.length > 1, 60);
  const en = (await radio()).log.slice(1);
  await lang('sl');
  T.check('in English, the last lap: "Last lap! ... is 1.2 s ahead of you, ... 0.8 s behind you." (or "You are leading")',
    en.length === 1 && /^Last lap! (.+ is \d+\.\d s ahead of you(, .+ \d+\.\d s behind you)?\.|You are leading(, .+ is \d+\.\d s behind you)?\.)$/.test(en[0]), JSON.stringify(en));

  // 5. six laps with fuel: the window for the stop at the second lap's line; on the lap it must be made BOKSI V TEM KROGU with the place it
  // gives; the stop made as told: after it the place
  await page.evaluate(() => { const g = window.__game; g.onAction('to-title'); g.onAction('to-settings'); document.querySelector('[data-set="fuel"] button[data-v="1"]').click(); document.querySelector('[data-set="length"] button[data-v="long"]').click(); g.onAction('settings-done'); });
  await startTrack(page, 'quezaltepeque');
  await page.evaluate(() => { window.__game.race.player.kt = null; });   // (every car offline has a tyre each of its own since 1. 11. 2026, Car.kt, on a circuit worn four times as fast: the stop for the fuel checked on a car without them, as in a race with a friend, as tests/browser/hud.test.mjs does)
  await setUp();
  // (the first lap's burn depends on the traffic in it: a lap of 56 s burns 0.30 of the tank, one of 61 s or more 0.34, and from 0.34 the plan
  // has no window left at the second lap's line, the engineer calls the stop at once; the weaker slipstream of 4. 11. 2026 made such a lap
  // one in ten. So the burn is capped at 0.28 of the tank a lap up to the line: the window is the same in every run, and the call to box is
  // checked on its own lap just below)
  // (the log may open with other calls: a safety car out in the first lap's crowd says "Varnostni avto! Pridi zdaj v bokse ..." and, when it
  // goes in, "Gremo, gremo, gremo!" before the window is told at the line; so the test waits for the window's own message and reads that one,
  // not log[0])
  await until((g) => { const P = g.race.player; if (P.lap < 2 && P.fuel != null) P.fuel = Math.max(P.fuel, Math.min(1, 1 - 0.28 * (P.dist - P.fuelD) / g.race.track.len)); return P.lap >= 2 && g.teamRadio.log.some(t => /^Gorivo ne bo zdržalo do cilja\./.test(t)); }, 80);
  await shown();
  const w = await radio();
  T.check('a race with fuel (6 laps): at the line the window for the stop the fuel needs', w.laps === 6 && w.log.some(t => /^Gorivo ne bo zdržalo do cilja\. (Okno za postanek: od \d\. do \d\. kroga\.|Postanek bo v \d\. krogu\.)$/.test(t)), JSON.stringify(w));
  await until((g) => { const P = g.race.player; if (g.teamRadio.log.some(t => /Boksi v tem krogu!/.test(t)) && !P.repairN && !P.inPit) P.pitWant = true; if (P.repairN && !P.inPit) P.pitWant = false;
    return g.teamRadio.log.some(t => /^Dober postanek/.test(t)) || P.lap >= 6; }, 200);
  const r5 = await radio(), msgs = await page.evaluate(() => window.__msgs.splice(0)), box = r5.log.find(t => /Boksi v tem krogu!/.test(t)), good = r5.log.find(t => /^Dober postanek/.test(t));
  T.check('... on the lap it must be made: BOKSI V TEM KROGU, "Boksi v tem krogu!" with the place the stop gives (and the tyres it gets)',
    !!box && /^Gorivo ne bo zdržalo do cilja\. Boksi v tem krogu! Po postanku boš (\d+\., .+ bo \d+,\d s pred tabo|še vedno prvi)\. Dobiš (mehke|srednje|trde) gume\.$/.test(box) && msgs.includes('BOKSI V TEM KROGU'), JSON.stringify({ box, msgs }));
  T.check('... the stop made as told: "Dober postanek." with the place', !!good && /^Dober postanek\. (Si \d+\.(, .+ je \d+,\d s pred tabo)?\.?|Vodiš\.)$/.test(good), JSON.stringify(r5.log));

  // 6. switched off: no clock, no radio
  await page.evaluate(() => { const g = window.__game; g.onAction('to-title'); g.onAction('to-settings'); document.querySelector('[data-set="radio"] button[data-v="0"]').click(); g.onAction('settings-done'); });
  await startTrack(page, 'quezaltepeque');
  await until((g) => g.race.player.lap >= 3, 120);
  const off = await page.evaluate(() => ({ mk: !!window.__game.race.mk, log: window.__game.teamRadio.log, on: document.getElementById('h-teamradio').classList.contains('on'), pause: (() => { const g = window.__game; g.pause(); const v = !document.getElementById('pause-strat').classList.contains('off'); g.resume(); return v; })(), stored: JSON.parse(localStorage.getItem('tdgp-settings')).radio }));
  T.check('switched off in the settings: no radio, no strategy in the pause menu (kept)', !off.mk && !off.log.length && !off.on && !off.pause && off.stored === 0, JSON.stringify(off));
  T.check('no page errors', !errors.length, errors.slice(0, 3).join(' | '));
} catch (e) {
  T.check('the test ran through', false, String(e && e.message || e).split('\n')[0]);
} finally {
  await browser.close(); await srv.close();
}
T.done();
