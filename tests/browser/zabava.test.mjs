// Zabava (docs/zabava.md) in the game: the novelties switched on for this test (window.__zabava), each one in a race of its own.
//   1. the system: the game loads with them, in the career and outside it the race begins by itself: no card, the lights, START, no errors
//   2. the elimination race (?nacin=elim): the countdown, the first cut, the end and its results
//   3. the coach and the gold ghost (a time trial on Katu-Jaryk)
//   4. the pursuit (?nacin=lov on Vršič)
//   5. the challenges by the road (Caracoles, a time trial): the marks
//   node tests/browser/zabava.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('zabava');
const srv = await serve();
const browser = await launch();
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const there = (page) => page.waitForFunction(() => window.__game.quick && window.__game.quick.done, null, { timeout: 240000 });
const CAREER = JSON.stringify({ v: 1, on: true, money: 10000, cars: ['levs'], upg: {}, earned: 0, races: 0, wins: 0 });
const on = (more) => `window.__zabava = true; ${more || ''}`;

try {
  // 1. a career race (Bathurst in the LEV S) and one outside the career, the novelties on: nothing waits for a tap
  for (const [name, url, more] of [['career', '?proga=bathurst&avto=levs', `localStorage.setItem('tdgp-career', ${JSON.stringify(CAREER)});`], ['no career', '?proga=bathurst', '']]) {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html' + url, {}, { width: 412, height: 892 }, { menu: true, init: on(more) });
    await there(page);
    const s = await page.evaluate(async () => {
      const g = window.__game, seen = [g.phase]; let card = false;
      for (let i = 0; i < 80 && g.phase !== 'racing'; i++) { g.sim(0.1, true); if (seen[seen.length - 1] !== g.phase) seen.push(g.phase); card = card || !!document.querySelector('[id^="zb-card"]'); await new Promise(r => requestAnimationFrame(r)); }
      if (seen[seen.length - 1] !== g.phase) seen.push(g.phase);   // (the lights can go out in the page's own frame, between two readings)
      return { career: !!(g.career && g.career.on), card, seen: seen.join('>'), n: Zabava.list.length };
    });
    T.check(name + ': no card before the start, the lights and START by themselves', !s.card && s.career === (name === 'career') && s.n >= 5 && /^((lights>)?racing)$/.test(s.seen), JSON.stringify(s));
    await page.evaluate(async () => { for (let i = 0; i < 10; i++) { window.__game.sim(1, true); await new Promise(r => requestAnimationFrame(r)); } });
    T.check(name + ': 10 s of the race with the novelties on: no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
    await ctx.close();
  }
  // 3. the elimination race: Bathurst (?nacin=elim), 22 cars, the countdown under the time, the first cut at 45 s, the end, the results
  {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html?proga=bathurst&nacin=elim', {}, { width: 412, height: 892 }, { menu: true });
    await there(page);
    await page.evaluate(async () => { const g = window.__game; for (let i = 0; i < 20 && g.phase !== 'racing'; i++) { g.sim(1, true); await new Promise(r => requestAnimationFrame(r)); } });
    const s0 = await page.evaluate(() => { const r = window.__game.race; return { mode: r.zbMode, n: r.cars.length, grid: r.player.grid, line: document.getElementById('hud').classList.contains('zb-line'), laps: r.laps }; });
    T.check('?nacin=elim on Bathurst: the elimination race, 22 cars, the player 11th, the line under the time on', s0.mode === 'elim' && s0.n === 22 && s0.grid === 11 && s0.line && s0.laps >= 3, JSON.stringify(s0));
    await page.evaluate(async () => { const g = window.__game; for (let i = 0; i < 40; i++) { g.sim(1, true); await new Promise(r => requestAnimationFrame(r)); } });
    const s1 = await page.evaluate(() => ({ gap: document.getElementById('h-gap').textContent, vis: getComputedStyle(document.getElementById('h-gap')).display, red: document.querySelectorAll('#h-tower .tw-r.zb-out').length }));
    T.check('at 40 s: the countdown under the time (IZLOČITEV ČEZ … s or NEVARNO!), shown; the timing tower has the red row of the first car in danger', /(^IZLOČITEV ČEZ \d+ s$|^NEVARNO! IZPADEŠ ČEZ \d+ s$)/.test(s1.gap) && s1.vis === 'block' && s1.red >= 1, JSON.stringify(s1));
    await page.evaluate(async () => { const g = window.__game; for (let i = 0; i < 7; i++) { g.sim(1, true); await new Promise(r => requestAnimationFrame(r)); } });
    const s2 = await page.evaluate(() => { const r = window.__game.race; return { out: r.cars.filter(c => c.zbOut).length, tot: document.getElementById('h-tot').textContent, word: document.getElementById('h-tower').textContent.includes('IZPADEL') || r.cars.filter(c => c.zbOut).some(c => c.isPlayer) }; });
    T.check('after the first cut (47 s): 2 cars out, 20 in (/20 by the place)', s2.out === 2 && s2.tot === '/20', JSON.stringify(s2));
    // the rest of the cuts at once (no driving): to the end; the results after the finish's seconds
    await page.evaluate(() => { const f = Zabava.list.find(x => x.id === 'elim'), r = window.__game.race; let k = 0; while (!f.st.end && k++ < 30) f.cut(r, f.alive(r)); });
    await page.evaluate(async () => { const g = window.__game; for (let i = 0; i < 8 && g.screen !== 'results'; i++) { g.sim(1, true); await new Promise(r => requestAnimationFrame(r)); } });
    await page.waitForFunction(() => window.__game.screen === 'results', null, { timeout: 30000 });
    const s3 = await page.evaluate(() => ({ title: document.getElementById('res-title').textContent, sub: document.getElementById('res-sub').textContent, rows: [...document.querySelectorAll('#res-table tbody tr')].map(tr => tr.textContent), out: window.__game.race.player.zbOut, nOut: window.__game.race.cars.filter(c => c.zbOut).length }));
    T.check('the results: Izpadel (with the place and when) or Zmaga! (survived every cut); 22 rows, the cars out say Izpadel', (s3.out ? s3.title === 'Izpadel' && /Izpadel si po .* na \d+\. mestu/.test(s3.sub) : s3.title === 'Zmaga!' && /Preživel si vse izločitve/.test(s3.sub)) && s3.rows.length === 22 && s3.rows.filter(t => /Izpadel/.test(t)).length === s3.nOut && s3.nOut >= 2, JSON.stringify({ t: s3.title, sub: s3.sub.slice(0, 120), n: s3.rows.length }));
    T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
    await ctx.close();
  }
  // 4. the coach and the gold ghost: a time trial on Katu-Jaryk with the gold ghost on (no best run yet): the ghost made in the background, then the
  //    coach compares the run with it in the results
  {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html?proga=katu', { zbGold: 1 }, { width: 640, height: 360 }, { menu: true, init: on() });
    await there(page);
    await page.waitForFunction(() => window.__game.phase === 'racing', null, { timeout: 90000 });
    const s0 = await page.evaluate(async () => { const g = window.__game, f = Zabava.list.find(x => x.id === 'trener'); for (let i = 0; i < 30 && !(f.sim && f.sim.done); i++) { g.sim(1, true); await new Promise(r => requestAnimationFrame(r)); } return { tt: g.race.timeTrial, done: !!(f.sim && f.sim.done), ref: f.ref && f.ref.what, gold: [...f.gold.values()].map(x => x.t) }; });
    T.check('a time trial with the gold ghost on: the autopilot\'s run made in the background within 30 s, the gold ghost the coach\'s reference (133 s)', s0.tt && s0.done && s0.ref === 'gold' && s0.gold[0] === 133, JSON.stringify(s0));
    await page.evaluate(async () => { const g = window.__game; for (let i = 0; i < 240 && g.screen !== 'results'; i++) { g.sim(1, true); await new Promise(r => requestAnimationFrame(r)); } });
    await page.waitForFunction(() => window.__game.screen === 'results', null, { timeout: 60000 });
    const s1 = await page.evaluate(() => { const el = document.getElementById('res-zb'); return { on: !!el && !el.classList.contains('off'), txt: el ? el.textContent : '' }; });
    T.check('the results: the coach\'s block (TRENER · proti zlatemu duhu) with corners or the praise', s1.on && /TRENER · proti zlatemu duhu/.test(s1.txt) && (/Ovinek|Zavoj|−\d/.test(s1.txt) || /Odlično/.test(s1.txt)), s1.txt.slice(0, 200));
    T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
    await ctx.close();
  }
  // 5. the pursuit (?nacin=lov on Vršič): the patrol car, the fugitive up the road, the line under the time, the catch and its results
  {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html?proga=vrsic&nacin=lov', {}, { width: 412, height: 892 }, { menu: true });
    await there(page);
    await page.evaluate(async () => { const g = window.__game; for (let i = 0; i < 20 && g.phase !== 'racing'; i++) { g.sim(1, true); await new Promise(r => requestAnimationFrame(r)); } });
    await page.evaluate(async () => { const g = window.__game; for (let i = 0; i < 8; i++) { g.sim(1, true); await new Promise(r => requestAnimationFrame(r)); } });
    const s0 = await page.evaluate(() => { const r = window.__game.race, f = Zabava.list.find(x => x.id === 'lov'); return { mode: r.zbMode, n: r.cars.length, police: !!r.player.police, tf: !!r.tf, gap: document.getElementById('h-gap').textContent, st: !!f.st }; });
    T.check('?nacin=lov on Vršič: the pursuit, the player\'s car a patrol car, the fugitive and the traffic, the line under the time (BEGUNEC … m or ARETACIJA)', s0.mode === 'lov' && s0.n === 2 && s0.police && s0.tf && s0.st && /^(BEGUNEC \d+ m|ARETACIJA \d+ %) · \d/.test(s0.gap), JSON.stringify(s0));
    await page.evaluate(() => { const f = Zabava.list.find(x => x.id === 'lov'); f.st.m = 2; });   // (over full: it drains a little each step while the fugitive is far)
    await page.evaluate(async () => { const g = window.__game; for (let i = 0; i < 8 && g.screen !== 'results'; i++) { g.sim(1, true); await new Promise(r => requestAnimationFrame(r)); } });
    await page.waitForFunction(() => window.__game.screen === 'results', null, { timeout: 30000 });
    const s1 = await page.evaluate(() => ({ title: document.getElementById('res-title').textContent, sub: document.getElementById('res-sub').textContent, rows: document.querySelectorAll('#res-table tbody tr').length, btn: document.getElementById('res-restart').textContent }));
    T.check('caught: the results Ulovljen! (the fugitive stopped after its time), three rows, Ponovi lov', s1.title === 'Ulovljen!' && /Begunca .* si ustavil po/.test(s1.sub) && s1.rows === 3 && s1.btn === 'Ponovi lov', JSON.stringify(s1));
    T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
    await ctx.close();
  }
  // 6. the challenges by the road on Caracoles (a time trial; not on Vršič: a test track since 6. 11. 2026): the marks drawn
  {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html?proga=caracoles&nacin=tt', {}, { width: 412, height: 732 }, { menu: true, init: on() });
    await there(page);
    await page.evaluate(async () => { const g = window.__game; for (let i = 0; i < 12 && g.phase !== 'racing'; i++) { g.sim(1, true); await new Promise(r => requestAnimationFrame(r)); } g.sim(2, true); });
    const s = await page.evaluate(() => {
      const iz = Zabava.list.find(f => f.id === 'izzivi');
      return { iz: iz.L.map(c => c.k).join(','), marks: (iz.objs || []).length };
    });
    T.check('Caracoles, a time trial: the challenges placed (radar, section, drift zone, golden posts), their marks drawn (the radar\'s sign, the posts)', s.iz === 'radar,odsek,drift,smernik,smernik,smernik' && s.marks === 2, JSON.stringify(s));
    T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
    await ctx.close();
  }
} catch (e) {
  T.check('the test ran to its end', false, String(e && e.stack || e).slice(0, 600));
} finally {
  await browser.close(); await srv.close();
}
T.done();
