// Šola vožnje T12 (the HUD, the map, the results): the drive's own HUD (js/sola/hud.js, css/sola.css) shows in the school's drive and
// goes on its exit; a normal race (Jezero) has no school element. A mock part (8 tasks with their points, the state ctx.state.vodenje /
// stebricki / dirka) stands for T6, T8 and T10. The map draws the path and the player (its red arrow); the results (js/sola/izid.js) show
// the 8 tasks' points, the total and the grade; Nazaj goes to the Šola vožnje screen, Ponovi starts the drive again.
//   node tests/browser/sola-hud.test.mjs
import { serve, launch, openGame, startTrack, simulate, checker } from './lib.mjs';

const T = checker('sola-hud');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: 'jezero', line: 0, autoGas: 0 }, { width: 1280, height: 720 });
  const act = (a) => page.evaluate((a) => window.__game.onAction(a, document.querySelector('[data-act="' + a + '"]')), a);
  const school = () => page.evaluate(() => ({ hud: !!document.getElementById('sola-hud'), body: document.body.classList.contains('sola-voz'), izid: !!document.getElementById('sola-izid') }));

  // 1. a normal race: no school element
  await startTrack(page, 'jezero');
  await simulate(page, 1);
  const n0 = await school();
  T.check('a normal race (Jezero): no school HUD, no body class, no results', !n0.hud && !n0.body && !n0.izid, JSON.stringify(n0));
  await act('to-title');

  // 2. the mock part: 8 tasks, the state the other themes write
  await page.evaluate(() => {
    const names = ['Speljevanje', 'Slalom med stebrički', 'Zaviranje na črti', 'Vzvratno parkiranje', 'Krog po stezi', 'Prehitevanje', 'Križišče', 'Dirka po mestu'];
    window.__end = false;
    Sola.add({ id: 'mock', tasks: names.map((n, i) => ({ id: 'm' + i, ime: n, score: () => ({ pts: [10, 8, 9, 6, 10, 7, 9, 5][i], max: 10, txt: 'ok' }) })), over: () => window.__end,
      step(dt, P, ctx) { const S = ctx.state; S.vodenje = { ime: 'Slalom med stebrički', navodilo: 'Zavij levo med prvima stebričkoma', znak: 'L', napredek: .4, naloga: 2, tocke: 18, cilj: (P.q ? P.q.s : 0) + 80 };
        S.stebricki = { zbiti: 1, vseh: 12 }; S.dirka = { mesto: 2, vseh: 4, odstevanje: 0, doCilja: 640, napredek: .35 }; } });
  });

  // 3. the school's drive: the HUD with the task, the chips, the race bar and the map
  await act('to-school');
  await act('sola-go');
  await page.waitForFunction(() => window.__game.race && window.__game.race.track.def.id === 'sola' && window.__game.phase === 'racing', null, { timeout: 120000 });
  await simulate(page, 2);
  await page.waitForTimeout(200);
  const h = await page.evaluate(() => { const q = (s) => document.querySelector('#sola-hud ' + s), tx = (s) => (q(s) || {}).textContent || '';
    const vis = (s) => { const e = q(s); return !!e && !e.classList.contains('sola-off') && e.getBoundingClientRect().width > 0; };
    return { hud: !!document.getElementById('sola-hud'), body: document.body.classList.contains('sola-voz'), name: tx('.sola-name'), n: tx('.sola-n'), pts: tx('.sola-pts'),
      posts: tx('.sola-posts'), place: tx('.sola-place'), task: vis('.sola-task'), race: vis('.sola-race'), map: vis('.sola-map'),
      gameMap: (() => { const m = document.getElementById('h-map'); return !!m && getComputedStyle(m).display !== 'none'; })() }; });
  T.check('the school drive: the HUD and the body class are there', h.hud && h.body, JSON.stringify(h));
  T.check('the task panel: the name, Naloga 2/8, the points', h.task && h.name.includes('Slalom') && /2\s*\/\s*8/.test(h.n) && /18/.test(h.pts), JSON.stringify(h));
  T.check('the posts counter 1/12 and the race position 2/4', /1\s*\/\s*12/.test(h.posts) && h.race && /2\s*\/\s*4/.test(h.place), JSON.stringify(h));
  T.check('our map is shown, the game\'s map hidden by our class', h.map && !h.gameMap, JSON.stringify(h));

  // 4. the map: the path (its grey) and the player (its red arrow) drawn on the canvas
  const px = await page.evaluate(() => { const c = document.querySelector('#sola-hud .sola-map canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let red = 0, path = 0, any = 0;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 40) continue; any++; const r = d[i], g = d[i + 1], b = d[i + 2];
      if (r > 220 && g > 60 && g < 120 && b > 50 && b < 110) red++; else if (Math.abs(r - g) < 18 && Math.abs(g - b) < 18 && r > 70) path++; }
    return { w: c.width, h: c.height, any, red, path }; });
  T.check('the map draws the path and the player (red pixels)', px.any > 2000 && px.path > 300 && px.red > 15, JSON.stringify(px));

  // 5. the end: the results with the 8 tasks, the total and the grade
  await page.evaluate(() => { window.__end = true; });
  await simulate(page, 0.5);
  await page.waitForSelector('#sola-izid', { timeout: 10000 });
  const iz = await page.evaluate(() => ({ rows: document.querySelectorAll('#sola-izid .sola-rows li').length, sum: (document.querySelector('#sola-izid .sola-sum') || {}).textContent,
    gr: (document.querySelector('#sola-izid .sola-gr') || {}).textContent, first: (document.querySelector('#sola-izid .sola-rows li') || {}).textContent,
    btns: [...document.querySelectorAll('#sola-izid .sola-btns button')].map(b => b.textContent), phase: window.__game.phase }));
  T.check('the results: 8 tasks, the total 64 / 80, a grade, the buttons Ponovi and Nazaj', iz.rows === 8 && /64\s*\/\s*80/.test(iz.sum) && /^4/.test(iz.gr) &&
    iz.first.includes('Speljevanje') && iz.btns.join() === 'Ponovi,Nazaj' && iz.phase === 'done', JSON.stringify(iz));
  await page.waitForTimeout(3200);   // (the results wait for a button: no automatic return to the title)
  const still = await page.evaluate(() => ({ izid: !!document.getElementById('sola-izid'), screen: window.__game.screen }));
  T.check('the results stay until a button (no automatic return)', still.izid, JSON.stringify(still));

  // 6. Ponovi: the drive again, the results gone, the HUD back
  await page.click('#sola-izid [data-act="sola-go"]');
  await page.waitForFunction(() => !document.getElementById('sola-izid') && window.__game.race && window.__game.race.track.def.id === 'sola' && ['intro', 'lights', 'racing'].includes(window.__game.phase), null, { timeout: 120000 });
  await page.evaluate(() => { window.__end = false; });
  await simulate(page, 1);
  const p = await school();
  T.check('Ponovi starts the drive again: the HUD back, no results', p.hud && p.body && !p.izid, JSON.stringify(p));

  // 7. the end again, then Nazaj: the Šola vožnje screen, no school element
  await page.evaluate(() => { window.__end = true; });
  await page.waitForFunction(() => window.__game.phase === 'racing', null, { timeout: 60000 }).catch(() => {});
  await simulate(page, 0.5);
  await page.waitForSelector('#sola-izid', { timeout: 10000 });
  await page.click('#sola-izid [data-act="to-school"]');
  await page.waitForFunction(() => window.__game.screen === 'school' && !document.getElementById('sola-izid'), null, { timeout: 60000 });
  const b = await school();
  T.check('Nazaj: the Šola vožnje screen, the HUD and the results gone', !b.hud && !b.body && !b.izid, JSON.stringify(b));

  // 8. Izhod during the drive (to-title) removes the HUD
  await page.evaluate(() => { window.__end = false; });
  await act('sola-go');
  await page.waitForFunction(() => !!document.getElementById('sola-hud'), null, { timeout: 120000 });
  await act('to-title');
  await page.waitForFunction(() => window.__game.screen === 'title', null, { timeout: 60000 });
  const t = await school();
  T.check('Izhod (to-title) during the drive removes the HUD', !t.hud && !t.body && !t.izid, JSON.stringify(t));

  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
