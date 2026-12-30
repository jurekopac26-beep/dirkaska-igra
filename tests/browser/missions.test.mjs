// The special missions (js/missions.js, css/missions.css): the quick entry ?misija=vaja (upright, 360 x 640): the mission's race on its
// track (alone, one run), the mission's panel in the HUD (its card with the goal, its clock
// counting down, its gauges, the hint) and nothing over the start: the middle and the lights free, upright and on its side; driven on the autopilot to the top: done, the result (the stars, the time, a new best), the record kept; Ponovi: the mission
// again; its damage gauge: failed at half damage, why; Misije: the list (the practice one under Za izbris), back to the title with no
// mission left; on its side (640 x 360) the panel and the result fit the screen; an unknown mission
// and one on a track about to be deleted: a toast. No errors on the page.
//   node tests/browser/missions.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('missions');
const srv = await serve();
const browser = await launch();
const ready = (page) => page.waitForFunction(() => window.__game.race && typeof Missions !== "undefined" && Missions.run && window.__game.phase !== 'none', null, { timeout: 240000 });
const st = (page) => page.evaluate(() => { const g = window.__game, r = g.race, m = document.getElementById('mis'), rect = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, r: b.right, b: b.bottom }; };
  return { phase: g.phase, screen: g.screen, track: r && r.track.def.id, cars: r ? r.cars.length : 0, tt: !!(r && r.timeTrial), run: Missions.run && { end: Missions.run.end, t: Missions.run.t, why: Missions.run.why }, cur: Missions.cur && Missions.cur.id,
    hudMis: document.getElementById('hud').classList.contains('mis'), card: m && m.querySelector('.mis-card h2') && m.querySelector('.mis-card h2').textContent, clock: m && m.querySelector('.mis-clock').textContent,
    rows: m ? [...m.querySelectorAll('.mis-row')].map(r => r.innerText.replace(/\s+/g, ' ').trim()) : [], hint: m && m.querySelector('.mis-hint').textContent, goal: (() => { const p = m && m.querySelector('.mis-card p'), b = p && p.getBoundingClientRect(); return b && b.height ? p.textContent : ''; })(),
    res: document.getElementById('mis-res') && document.getElementById('mis-res').innerText.replace(/\s+/g, ' '), list: document.getElementById('mis-list') && document.getElementById('mis-list').innerText.replace(/\s+/g, ' '),
    rec: JSON.parse(localStorage.getItem('rra-misije') || '{}'), W: innerWidth, H: innerHeight, rRes: rect('#mis-res .mis-box'), rRows: rect('#mis .mis-rows'), rCard: rect('#mis .mis-card'), rLights: rect('#h-lights'), rClock: rect('#mis .mis-clock'),
    mid: m ? [...m.children].filter(e => { const b = e.getBoundingClientRect(); return b.width && b.x < innerWidth / 2 && b.right > innerWidth / 2 && b.bottom > innerHeight * 0.12 && b.y < innerHeight * 0.55; }).map(e => e.className) : [] }; });
const inView = (b, s) => b && b.x >= 0 && b.y >= 0 && b.r <= s.W + 0.5 && b.b <= s.H + 0.5;
const apart = (a, b) => a && b && (a.r <= b.x || b.r <= a.x || a.b <= b.y || b.b <= a.y);
// before START: the goal and the time read off the panel, no card over the middle, the lights clear of all of it
const start = (tag, s) => T.check(`${tag}, the lights on: the goal and the time in the panel, no card over the middle, the lights free`, s.phase === 'lights' && /^Pripelji avto na vrh v treh minutah/.test(s.goal) && s.clock === '03:00' && !s.mid.length && [s.rCard, s.rRows, s.rClock].every(b => inView(b, s) && apart(b, s.rLights)), JSON.stringify({ phase: s.phase, goal: s.goal, clock: s.clock, mid: s.mid, card: s.rCard, rows: s.rRows, lights: s.rLights }));
// every mission's title and goal on the same card: the longest too stays clear of the lights and the gauges
const longest = async (tag, page) => {
  const s = await page.evaluate(() => { const h = document.querySelector('#mis .mis-card h2'), p = document.querySelector('#mis .mis-card p'), was = [h.textContent, p.textContent], B = (q) => { const b = document.querySelector(q).getBoundingClientRect(); return { x: b.x, y: b.y, r: b.right, b: b.bottom }; };
    const all = Missions.DEFS.map(d => { h.textContent = d.title; p.textContent = d.goal; return Object.assign(B('#mis .mis-card'), { id: d.id }); }); h.textContent = was[0]; p.textContent = was[1]; return { all, lights: B('#h-lights'), rows: B('#mis .mis-rows'), W: innerWidth, H: innerHeight }; });
  const bad = s.all.filter(c => !inView(c, s) || !apart(c, s.lights) || !apart(c, s.rows));
  T.check(`${tag}: every mission's goal on the card, off the lights and the gauges`, s.all.length > 20 && !bad.length, JSON.stringify({ n: s.all.length, bad, lowest: Math.max(...s.all.map(c => c.b)), lights: s.lights.y }));
};
try {
  {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html?misija=vaja', {}, { width: 360, height: 640 }, { touch: true, misijeIgre: true });
    await ready(page); await page.waitForTimeout(400);
    let s = await st(page);
    T.check('?misija=vaja: the mission\'s race on Bâlea, alone, one run', s.track === 'balea' && s.cars === 1 && s.tt && s.cur === 'vaja' && s.screen === 'none', JSON.stringify({ track: s.track, cars: s.cars, cur: s.cur, screen: s.screen }));
    T.check('the panel: the card, the clock at 03:00, the gauges, the hint', s.hudMis && s.card === 'Vaja: na vrh' && s.clock === '03:00' && s.rows.length === 2 && /^DO CILJA/.test(s.rows[0]) && /Vozi hitro/.test(s.hint), JSON.stringify(s));
    start('upright', s); await longest('upright', page);
    await page.evaluate(() => window.__game.sim(20, true));
    s = await st(page);
    T.check('driving: the title only on the card, the clock counts down, the way to the finish and the car in the gauges', !s.goal && /^02:[34]\d$/.test(s.clock) && /DO CILJA \d,\d km/.test(s.rows[0]) && /AVTO 100 %/.test(s.rows[1]) && s.run.t > 10, JSON.stringify({ clock: s.clock, rows: s.rows, t: s.run.t }));
    T.check('upright: the card and the gauges on the screen, apart', inView(s.rCard, s) && inView(s.rRows, s) && (s.rCard.r <= s.rRows.x || s.rCard.b <= s.rRows.y), JSON.stringify({ c: s.rCard, r: s.rRows }));
    await page.evaluate(() => window.__game.sim(200, true));
    await page.waitForFunction(() => document.getElementById('mis-res'), null, { timeout: 20000 });
    s = await st(page);
    T.check('to the top: done, the race over, the result (stars, time, a new best)', s.run.end === 'win' && s.phase === 'done' && /MISIJA OPRAVLJENA!/.test(s.res) && /★/.test(s.res) && /NOV REKORD!/.test(s.res) && inView(s.rRes, s), JSON.stringify({ run: s.run, phase: s.phase, res: s.res }));
    T.check('the record kept (the best time, the stars, one run)', s.rec.vaja && s.rec.vaja.runs === 1 && s.rec.vaja.stars >= 1 && Math.abs(s.rec.vaja.best - s.run.t) < 1e-6, JSON.stringify(s.rec));
    // Ponovi: the mission again; the car damaged past half: failed
    await page.click('#mis-res [data-mis="again"]'); await ready(page);
    await page.evaluate(() => window.__game.sim(8, true));
    s = await st(page);
    T.check('Ponovi: the mission again from the start, no result', !s.res && s.cur === 'vaja' && !s.run.end && s.run.t < 8 && s.phase === 'racing', JSON.stringify({ res: s.res, run: s.run, phase: s.phase }));
    await page.evaluate(() => { window.__game.race.player.dmg = 0.55; window.__game.sim(0.5, true); });
    await page.waitForFunction(() => document.getElementById('mis-res'), null, { timeout: 20000 });
    s = await st(page);
    T.check('half damage: failed, why; no new best, two runs', s.run.end === 'fail' && /MISIJA NEUSPELA/.test(s.res) && /preveč poškodovan/.test(s.res) && !/NOV REKORD/.test(s.res) && s.rec.vaja.runs === 2, JSON.stringify({ run: s.run, res: s.res, rec: s.rec }));
    // Misije: back to the title, the list over it
    await page.click('#mis-res [data-mis="list"]'); await page.waitForTimeout(800);
    s = await st(page);
    T.check('Misije: the title, no mission left, the list (the practice one under Za izbris, its stars)', s.screen === 'title' && !s.cur && !s.hudMis && /POSEBNE MISIJE|Posebne misije/i.test(s.list) && /ZA IZBRIS/i.test(s.list) && /VAJA/.test(s.list) && /★/.test(s.list), JSON.stringify({ screen: s.screen, cur: s.cur, list: s.list }));
    await page.click('#mis-list [data-mis="close"]');
    T.check('the list closes', !(await st(page)).list);
    T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
    await ctx.close();
  }
  // on its side: the panel and the result fit
  {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html?misija=vaja', {}, { width: 640, height: 360 }, { touch: true, misijeIgre: true });
    await ready(page); await page.waitForTimeout(400);
    let s = await st(page); start('on its side', s); await longest('on its side', page);
    await page.evaluate(() => window.__game.sim(12, true)); s = await st(page);
    T.check('on its side: the card and the gauges on the screen, apart', inView(s.rCard, s) && inView(s.rRows, s) && s.rCard.r <= s.rRows.x, JSON.stringify({ c: s.rCard, r: s.rRows }));
    await page.evaluate(() => { window.__game.race.player.dmg = 0.6; window.__game.sim(0.5, true); });
    await page.waitForFunction(() => document.getElementById('mis-res'), null, { timeout: 20000 });
    s = await st(page);
    T.check('on its side: the result on the screen', inView(s.rRes, s), JSON.stringify(s.rRes));
    await page.click('#mis-res [data-mis="title"]'); await page.waitForTimeout(600);
    s = await st(page);
    T.check('Glavni meni: the title, no mission', s.screen === 'title' && !s.cur && !s.res, JSON.stringify({ screen: s.screen, cur: s.cur }));
    T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
    await ctx.close();
  }
  // an unknown mission, and one whose track is about to be deleted (Core.IZBRIS): a toast, the title
  for (const m of ['nikoli', '17']) {
    const init = () => document.addEventListener('DOMContentLoaded', () => { const el = document.getElementById('toast'); window.__toasts = []; new MutationObserver(() => window.__toasts.push(el.textContent)).observe(el, { childList: true, characterData: true, subtree: true }); });
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html?misija=' + m, {}, { width: 640, height: 360 }, { init, misijeIgre: true });
    await page.waitForTimeout(2500);
    const s = await page.evaluate(() => ({ toasts: window.__toasts, cur: Missions.cur, race: !!window.__game.race }));
    T.check('?misija=' + m + ': no mission, a toast names it', !s.cur && !s.race && s.toasts.some(t => t.includes('misija=' + m)), JSON.stringify(s));
    T.check('no errors on the page', !errors.length, errors.slice(0, 3).join(' | '));
    await ctx.close();
  }
} finally {
  await browser.close(); await srv.close();
}
T.done();
