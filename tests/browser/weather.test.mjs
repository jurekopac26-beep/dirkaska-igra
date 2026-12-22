// Sector times, the set-up, tyres and a changing weather in the game (the Red Bull Ring, the player on autopilot): the track screen's
// set-up rows (wing and gears, kept per track, given to the race) and the "Menljivo" weather; a race where the rain starts at 20 s: the
// message, the hint to come in for rain tyres, the tyres on the HUD (each its own since 1. 11. 2026, Car.kt: the four dots, class kt; the
// compound's word, no %; on a red chip: the wrong ones), a pit stop for rain tyres (the message, the new set on the HUD cold: the word and
// the dots light blue); the sector times on the HUD (S1-S3); a race
// where the rain stops: the message, the drying road and the dry racing line. The weather's look as it changes: the sky grey before the rain,
// the road wet in patches, the dry line and the puddles made at the start.
//   node tests/browser/weather.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('sectors, set-up, tyres and a changing weather');
const COLD = 'rgb(127, 211, 255)';   // (a new set right after a stop, game.js tyreHUD)
const srv = await serve();
const browser = await launch();
try {
  // (no damage: on slicks in the wet the autopilot knocks the others, on the first lap and at the way into the pits, where the field comes in
  // for rain tyres too; the knocks added up, the car was wrecked before the pit lane, and stood there for the rest of the race)
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: 'rbring', weather: 'dry', damage: 0 }, { width: 390, height: 844 });
  const act = (a) => page.evaluate((a) => window.__game.onAction(a), a);
  const hud = () => page.evaluate(() => { const r = window.__game.race, P = r.player, el = (id) => document.getElementById(id);
    return { rain: r.rain, water: r.water, line: r.lineWater, ty: P.ty && { k: P.ty.k, wear: P.ty.wear }, pit: P.pitState, inPit: P.inPit, lap: P.lap,
      msg: el('h-msg').textContent, msgOn: el('h-msg').classList.contains('show'), toast: el('toast').textContent, tyre: el('h-tyre').className + ':' + el('h-tyre').textContent, tyC: getComputedStyle(el('h-tyre').querySelector('b')).color, dotC: [...el('h-tyre').querySelectorAll('.dts i')].map(i => getComputedStyle(i).backgroundColor),
      sec: [...el('h-sec').children].map(i => i.className + ':' + i.textContent), setup: P.setup }; });
  // step the race (paused, on autopilot), then draw the HUD as a frame of the running race would (g.hud: the race not stepped). Two real
  // frames with the race resumed would step it on the real clock: on a slow machine the race ran differently each time (a rival's
  // mistake, the safety car, the pit lane missed)
  const sim = (t) => page.evaluate((t) => { const g = window.__game; g.pause(); g.sim(t, true); g.hud(); }, t);
  // on until the race clock (from the lights) reads t: however long the intro before the lights is (the Red Bull Ring's jets fly over first)
  // the HUD's messages as they come, each one (the line in the middle is shared: a rival's duel or mistake may follow the weather's news,
  // even within the same steps, so the line is not read at one moment but its log since the last look)
  await page.evaluate(() => { window.__msgs = []; new MutationObserver((recs) => { for (const r of recs) for (const n of r.addedNodes) { const t = n.textContent; if (t) window.__msgs.push(t); } }).observe(document.getElementById('h-msg'), { childList: true, subtree: true }); });
  const msgs = () => page.evaluate(() => window.__msgs.splice(0));
  const simTo = async (t) => { for (let k = 0; k < 40; k++) { const r = await page.evaluate(() => { const R = window.__game.race; return R.state === 'racing' ? R.time : -1; }); if (r >= t) return; await sim(Math.min(3, r < 0 ? 3 : t - r + 0.02)); } };

  // 1. the track screen: the set-up per track, the changing weather
  await act('to-track'); await page.waitForTimeout(300);
  const ui = await page.evaluate(() => {
    const seg = (k) => [...document.querySelectorAll(`[data-set="${k}"] button`)].map(b => b.textContent + (b.classList.contains('sel') ? '*' : '')).join(',');
    const before = { wing: seg('wing'), gear: seg('gear'), weather: seg('weather') };
    document.querySelector('[data-set="wing"] button[data-v="0"]').click(); document.querySelector('[data-set="gear"] button[data-v="2"]').click();
    return { before, after: { wing: seg('wing'), gear: seg('gear') }, S: JSON.stringify(window.__game.S.setup), toast: document.getElementById('toast').textContent }; });
  T.check('track screen: wing and gears (standard at first), "Menljivo" weather; a choice is kept for the chosen track',
    ui.before.wing === 'Malo,Srednje*,Veliko' && ui.before.gear === 'Kratke,Srednje*,Dolge' && /Menljivo/.test(ui.before.weather) && ui.after.wing === 'Malo*,Srednje,Veliko' && ui.after.gear === 'Kratke,Srednje,Dolge*'
    && ui.S === '{"rbring":{"wing":0,"gear":2}}' && /Štajerska, Avstrija: malo krila, dolge prestave/.test(ui.toast), JSON.stringify(ui));

  // 2. a race where the rain starts at 20 s (dry, slicks at the start); a list: a changing day (wst.med), its look with it
  await page.evaluate(() => { window.__game.wxNext = { rain: 0, wx: [{ at: 20, dur: 15, to: 1 }] }; });
  await startTrack(page, 'rbring');
  // (six laps, not the track's two: the autopilot comes in for the rain tyres at the end of a lap and may miss the way in at the end of the
  // first, where the whole field comes in too; run 1591 of the pull request 404 found it in the second lap still on slicks. In a race of two
  // laps a missed way in has no second try (tried with a forced miss: the car ran on to the finish on slicks); with six it comes in at the
  // end of the second or the third lap. The race's laps are read where they are needed, so they can be set after the start)
  await page.evaluate(() => { window.__game.race.laps = 6; });
  await sim(0.05);   // (two frames drawn: the HUD)
  const h0 = await hud();
  T.check('the race: the set-up of the track on the car, slicks, the tyres on the HUD (the compound\'s word, no %; not cold at the start)', h0.setup.wing === 0 && h0.setup.gear === 2 && h0.ty.k === 'dry' && /^on kt dry c[SMH]:(MEHKE|SREDNJE|TRDE)$/.test(h0.tyre) && h0.tyC !== COLD && h0.sec.join() === ':S1,:S2,:S3', JSON.stringify(h0));
  // (a changing day's start: the sky greys a minute before the rain (here due at 20 s), the road still dry; the dry line and the puddles made
  // with the world's start, hidden: their shaders compiled then (Render.attachRace), not in the race as the rain comes)
  const fx = () => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))).then(() => page.evaluate(() => {
    const S = Render.scene, m = S.getObjectByName('dryline'), p = S.getObjectByName('rainpuddles'), f = Render.wetFx();
    return { rain: window.__game.race.rain, water: f.water, sky: f.sky, patches: f.patches, dark: f.patchDark, dl: m ? m.visible : null, pud: p ? p.visible : null }; }));
  const f0 = await fx();
  T.check('a changing day before the rain: the sky greys, the road dry (no wet patches), the dry line and the puddles made but hidden', f0.rain === 0 && f0.sky > 0.5 && f0.patches <= 0 && f0.dark === 0 && f0.dl === false && f0.pud === false, JSON.stringify(f0));
  await msgs(); await simTo(22);
  const h1 = await hud(), m1 = await msgs(), f1 = await fx();
  T.check('the first drops: the road darkens in patches (not yet wet all over)', f1.rain > 0 && f1.dark > 0 && f1.patches < 1, JSON.stringify(f1));
  T.check('the rain starts: "DEŽ", the hint to come in for rain tyres', h1.rain > 0 && m1.includes('DEŽ') && /dežne gume/.test(h1.toast), JSON.stringify({ h1, m1 }));
  // (the player asks for the pits and keeps asking until the stop: the autopilot takes the pit lane next time by; if it misses the way in,
  // the next lap's. Asked once only, a miss was for good: over the lane's line at the way in and back out again (the Red Bull Ring's way
  // in, where the lane's line begins close to the autopilot's), the pit autopilot gives the car back and drops the call it took over
  // (game.js pitCtl, pitFree), so the car ran on to the finish on slicks: CI run 1832 of #322, 8. 11. 2026, docs/nestabilni-testi.md)
  const ask = () => page.evaluate(() => { const P = window.__game.race.player; if (!P.inPit && P.ty.k !== 'wet') P.pitWant = true; });
  let h2 = null, hb = null; await msgs();
  for (let k = 0; k < 300; k++) { await ask(); await sim(2); h2 = await hud(); if (!hb && h2.ty.k === 'dry' && h2.water > 0.4) hb = h2; if (h2.ty.k === 'wet') break; }   // (up to 10 min: the car comes round to the pit lane, at the end of the first lap or, missed, of the second or third)
  const h2b = await hud(), m2 = await msgs();
  T.check('slicks on a wet road: the word on a red chip on the HUD (the wrong tyres) until the stop', !!hb && /^on kt dry c[SMH] bad:(MEHKE|SREDNJE|TRDE)$/.test(hb.tyre), JSON.stringify(hb));
  await sim(0.6); const h3 = await hud();
  T.check('pit stop: rain tyres fitted ("DEŽNE GUME"), new on the HUD and cold: the word and the four dots light blue', h2.ty.k === 'wet' && m2.some(m => /DEŽNE GUME/.test(m)) && /^on kt wet cold:DEŽNE$/.test(h3.tyre) && h3.tyC === COLD && h3.dotC.length === 4 && h3.dotC.every(c => c === COLD), JSON.stringify({ h2, h3, m2 }));
  T.check('sector times on the HUD: S1 with a time', /^(ob|pb|sl):S1 \d+\.\d+$/.test(h2b.sec[0]), h2b.sec.join(' | '));
  await page.evaluate(() => window.__game.resume());

  // 3. a race where the rain stops: the road dries, the racing line first (the dry line drawn)
  await act('to-title'); await page.waitForTimeout(200);
  await page.evaluate(() => { window.__game.wxNext = { rain: 1, wx: { at: 8, dur: 6, to: 0 } }; });
  await startTrack(page, 'rbring');
  const d0 = await hud();
  await msgs(); await simTo(21); const d1 = await hud(), m3 = await msgs();
  await sim(60); const d2 = await hud();
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));   // (a frame drawn after the sim: the dry line's opacity follows the water of the last frame drawn)
  const line = await page.evaluate(() => { const m = Render.scene.getObjectByName('dryline'), p = Render.scene.getObjectByName('rainpuddles');
    return m && { vis: m.visible, op: +m.material.opacity.toFixed(2), ro: m.renderOrder, pud: p && { vis: p.visible, ro: p.renderOrder, dry: +p.material.uniforms.uDry.value.toFixed(2) } }; });
  T.check('the rain stops: rain tyres at the start, "DEŽ JE PONEHAL", the road still wet', d0.ty.k === 'wet' && d0.rain === 1 && d1.rain === 0 && m3.includes('DEŽ JE PONEHAL') && d1.water > 0.8, JSON.stringify({ d0: d0.ty, d1, m3 }));
  T.check('the road dries, the racing line first: the dry line drawn along it', d2.line < d2.water - 0.1 && line && line.vis && line.op > 0.3, JSON.stringify({ water: d2.water, line: d2.line, mesh: line }));
  T.check('the puddles drawn over the dry line, gone on it as much as it has dried', !!line && !!line.pud && line.pud.vis && line.pud.ro > line.ro && line.pud.dry === line.op, JSON.stringify(line));
  await page.evaluate(() => window.__game.resume());

  // 4. the start of a changing day, rolled when the menu shows it (rollWet), is for one start only: a start that does not use it (another
  // weather) does not leave it for a later one
  await act('to-title'); await page.waitForTimeout(200);
  await page.evaluate(() => { const g = window.__game; g.wxNext = null; g.S.weather = 'change'; });
  const wx1 = await page.evaluate(() => { const g = window.__game, wet = g.rollWet(); return { wet, held: g.wxWet }; });
  await page.evaluate(() => window.__game.S.weather = 'dry');
  await startTrack(page, 'rbring');
  const wx2 = await page.evaluate(() => window.__game.wxWet);
  T.check('a changing day\'s wet or dry start, rolled in the menu, is gone once a race has started (not kept for a later one)', typeof wx1.wet === 'boolean' && wx1.held === wx1.wet && wx2 === null, JSON.stringify({ wx1, wx2 }));
  await page.evaluate(() => window.__game.resume());

  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
