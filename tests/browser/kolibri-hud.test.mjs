// The race screen with the KOLIBRI (the user's, approved on the mocks), on a phone upright (390 x 844) and on its side (640 x 360), and on a
// computer (1280 x 720): the timing tower at the top upright, right under the map on its side (31. 12. 2026) (one row of six: the first three, the one ahead, the player, the one behind, ⋯
// between those not in a row; everything else 32 px lower, nothing over the map or the buttons), the top left (21/22 as big, the
// total yellow, the speed under it; the line under the clock under that block; nothing under the clock until there is a time; no
// ZAVETRJE), the driving buttons (LEFT / RIGHT and BRAKE / GAS as pairs 3 px apart, as big as each other, the pedals' icons, a press that
// tips the pedal in without changing its colour), the KOLIBRI's tyre dots (each its own colour, one on fire, a wheel off: an empty ring)
// and the wheel off at a real knock: the car stops, then the whole car on fire (never while it drives, 19. 12. 2026) and KONEC IGRE (no ZAMENJAJ KOLO since 9. 11. 2026), the settings (Poškodbe avtov Samo
// videz and Časovna tabela Zgoraj by default, Izklop · Zgoraj · Ob zemljevidu)
//   node tests/browser/kolibri-hud.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('KOLIBRI: tyres, a wheel off and the game over, the tower at the top, the driving buttons, the settings');
const srv = await serve(), browser = await launch();
const URL = srv.base + '/index.html?proga=bathurst&nacin=dirka&avto=kolibri&t=20';
const ov = (a, b) => a && b && a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;

async function screen(name, vp, touch) {
  const side = vp.width > vp.height;   // (on its side Zgoraj stands under the map: the user, 31. 12. 2026)
  const { page, errors, ctx } = await openGame(browser, URL, { tower: 1, control: 'buttons', quality: 'low', shadows: 0 }, vp, { touch });
  await page.waitForFunction(() => window.__game.quick && window.__game.quick.done, null, { timeout: 240000 });
  await page.evaluate(async () => { const g = window.__game; g.resume(); for (let i = 0; i < 3; i++) { g.sim(1, true); await new Promise(r => requestAnimationFrame(r)); } await new Promise(r => setTimeout(r, 400)); });
  const L = await page.evaluate(() => {
    window.__game.hud(0.3);   // (the tower is drawn anew only every 0.25 s: drawn now and read in the same task, from the same order; else a place changed since its last drawing, on a slow machine, fails the row of six)
    const $ = (id) => document.getElementById(id), R = (id) => { const e = $(id); if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height }; };
    const st = $('tw-strip'), cells = [...st.querySelectorAll('.c')], O = window.__game.race.order, P = window.__game.race.player, pi = O.indexOf(P);
    const fs = (id) => parseFloat(getComputedStyle($(id)).fontSize);
    return { strip: R('tw-strip'), under: R('h-tower'), rows: $('h-tower').querySelectorAll('.tw-r').length, cells: cells.map(c => +c.querySelector('b').textContent), me: cells.findIndex(c => c.classList.contains('me')), seps: st.querySelectorAll('.sep').length, pi, n: O.length,
      map: R('h-map'), pause: R('btn-pause'), rank: R('h-main'), pos: R('h-pos'), tot: R('h-tot'), spd: R('h-spd'), row2: R('h-row2'), times: R('h-times'), split: $('h-split') && getComputedStyle($('h-split')).marginTop,
      fPos: fs('h-pos'), fTot: fs('h-tot'), totCol: getComputedStyle($('h-tot')).color, tow: !!$('h-tow'), best: getComputedStyle($('h-best')).visibility,
      btn: ['c-left', 'c-right', 'c-brake', 'c-gas'].map(R), icons: ['c-brake', 'c-gas'].map(id => { const s = $(id).querySelector('svg'); return s ? s.getBoundingClientRect().width : 0; }),
      words: ['c-brake', 'c-gas'].map(id => $(id).textContent.trim()), oldTower: getComputedStyle($('h-tower')).display };
  });
  // the tower kept up by the game's own frames, not by the test's g.hud above (it would hide a tower the game no longer draws): over 2 s
  // of the race drawn anew, and the player's place on it never older than 0.5 s of the race (0.25 s and a frame, at most 0.1 s)
  const own = await page.evaluate(async (id) => { const g = window.__game, el = document.getElementById(id), t0 = g.race.time, w0 = performance.now(), held = [], old = []; let h = el.innerHTML, n = 0;
    while (g.race.time < t0 + 2 && performance.now() - w0 < 60000) { await new Promise(r => requestAnimationFrame(r));
      const t = g.race.time, me = el.querySelector('.me b'), shown = me ? +me.textContent : 0; held.push([t, g.race.order.indexOf(g.race.player) + 1]);
      if (el.innerHTML !== h) { h = el.innerHTML; n++; }
      if (t > t0 + 0.5 && !held.some(([u, p]) => u >= t - 0.5 && p === shown)) old.push([+(t - t0).toFixed(2), shown, held[held.length - 1][1]]); }
    return { race: +(g.race.time - t0).toFixed(2), n, old: old.slice(0, 5) }; }, side ? 'h-tower' : 'tw-strip');
  T.check(`${name}: the game itself draws the tower anew as it races, your place on it at most 0.5 s old`, own.race >= 2 && own.n >= 1 && !own.old.length, JSON.stringify(own));
  if (side) T.check(`${name}: Zgoraj on its side: the tower right under the map, as wide as it, no row at the top`, !L.strip && L.under && L.under.top >= L.map.bottom && L.under.top - L.map.bottom < 60 && Math.abs(L.under.right - L.map.right) < 1 && L.rows > 3, JSON.stringify([L.under, L.map, L.rows]));
  else {
  T.check(`${name}: the tower at the top, one row at the very top edge`, L.strip && L.strip.top <= 1 && Math.abs(L.strip.height - 32) < 1, JSON.stringify(L.strip));
  const want = new Set([0, 1, 2, L.pi - 1, L.pi, L.pi + 1].filter(i => i >= 0 && i < L.n));   // (the last of the field has nobody behind)
  const got = new Set(L.cells.map(n => n - 1));
  T.check(`${name}: six drivers: the first three, the one ahead, you (yellow), the one behind; ⋯ between those not in a row`, L.cells.length === 6 && [...want].every(i => got.has(i)) && L.cells[L.me] === L.pi + 1 && L.seps === (L.pi > 4 ? 1 : 0), `${L.cells.join(' ')} you ${L.pi + 1}, ⋯ ${L.seps}`);
  }
  T.check(`${name}: everything else under it (the top left, the clock, the map, the pause), the old tower not shown`, (side || L.rank.top >= L.strip.bottom - 1 && L.times.top >= L.strip.bottom) && (side || L.map.top >= L.strip.bottom && L.pause.top >= L.strip.bottom && L.oldTower === 'none'));
  T.check(`${name}: 21/22: the total as big as the place and yellow, the speed under them`, Math.abs(L.fPos - L.fTot) < 0.5 && /255, 210, 63/.test(L.totCol) && L.spd.top >= L.pos.bottom - 2 && Math.abs(L.pos.top - L.tot.top) < 2, `${L.fPos} / ${L.fTot}`);
  T.check(`${name}: no ZAVETRJE label; nothing under the clock before a time`, !L.tow && L.best === 'hidden');
  if (touch) {
    const [l, r, b, g] = L.btn;
    T.check(`${name}: LEFT / RIGHT and BRAKE / GAS: pairs 3 px apart, every button as big as the pedals`, Math.abs(r.left - l.right - 3) < 1 && Math.abs(g.left - b.right - 3) < 1 && [l, r, b].every(x => Math.abs(x.width - g.width) < 1 && Math.abs(x.height - g.height) < 1), L.btn.map(x => Math.round(x.width) + 'x' + Math.round(x.height)).join(' '));
    T.check(`${name}: the pedals' icons (58 px), no words on them`, L.icons.every(w => Math.abs(w - 58) < 1) && L.words.every(w => !w));
    T.check(`${name}: nothing over the map or the buttons (the tower, the top left)`, ![L.strip, L.under, L.rank].some(a => ov(a, L.map) || L.btn.some(x => ov(a, x))));
  }
  return { page, errors, ctx, L };
}

// 1. upright
{
  const { page, errors, ctx, L } = await screen('upright 390 x 844', { width: 390, height: 844 }, true);
  void L; T.check('upright: the line under the clock goes under the taller block at the left', await page.evaluate(() => { const s = document.getElementById('h-split'); s.textContent = 'KROG 1: 01:58.123'; s.className = 'show'; const a = s.getBoundingClientRect(), b = document.getElementById('h-row2').getBoundingClientRect(); s.className = ''; return a.top >= b.bottom - 1; }));
  // the pedal pressed: tipped in, its colour as it was
  const press = await page.evaluate(async () => { const e = document.getElementById('c-gas'), c0 = getComputedStyle(e).backgroundColor, b0 = getComputedStyle(e).borderColor; e.classList.add('on'); await new Promise(r => setTimeout(r, 200)); const cs = getComputedStyle(e), out = { t: cs.transform, c: cs.backgroundColor, b: cs.borderColor, c0, b0, d: cs.transitionDuration }; e.classList.remove('on'); out.d1 = getComputedStyle(e).transitionDuration; return out; });
  T.check('a pedal pressed: tipped in at its foot, sunk and smaller, its colour as it was (0.08 s down, 0.12 s up)', press.t !== 'none' && press.c === press.c0 && press.b === press.b0 && /0\.08s/.test(press.d) && /0\.12s/.test(press.d1), JSON.stringify(press));
  // the tyres: each dot its own colour; one on fire; its wheel off: the game over
  const dots = await page.evaluate(async () => { const g = window.__game, P = g.race.player; P.kt.w = [0, 0.24, 0.5, 0.9]; P.kt.d = [0, 0, 0, 0]; g.sim(0.05, true); await new Promise(r => requestAnimationFrame(r));
    return [...document.querySelectorAll('#h-tyre .dts i')].map(i => getComputedStyle(i).backgroundColor); });
  T.check('the KOLIBRI\'s dots: each tyre its own colour (new green, worn yellow to orange, never red from the wear alone)', (() => { const c = dots.map(x => (x.match(/\d+/g) || []).map(Number)); return c[0][1] > 200 && c[0][0] < 80 && new Set(dots).size === 4 && c.every(v => v[1] > 90) && c[1][0] < c[2][0] && c[2][1] > c[3][1]; })(), dots.join(' | '));
  const hot = await page.evaluate(async () => { const g = window.__game, P = g.race.player; P.kt.d = [0.2, 1, 0, 0]; P.kt.hot = 1; g.sim(0.05, true); await new Promise(r => requestAnimationFrame(r));
    return document.querySelectorAll('#h-tyre .dts i')[1].className; });
  await page.screenshot({ path: 'test-results/kolibri-hud-upright.png' }).catch(() => {});
  const off = await page.evaluate(async () => { const g = window.__game, P = g.race.player, fr = () => new Promise(r => requestAnimationFrame(r)); Core.applyDamage(P, 0.009, 0, 0.7); g.sim(0.05, true); await fr(); await fr();
    const out = { miss: document.querySelectorAll('#h-tyre .dts i')[1].className, wl: P.wreck.wl, burn: P.wreck.rule.burn, fire: Render.burning(P), btn: !!document.getElementById('wheel-swap') };
    for (let i = 0; i < 50 && g.screen !== 'over'; i++) g.sim(0.1, true);   // (to the stop: KONEC IGRE comes up in the step; stepped on, the test's driver would drive the wreck away)
    await fr(); await fr(); for (let i = 0; i < 6; i++) Render.frame(1 / 60, 1, P, g.S.camera, {});   // (the fire is caught by a frame drawn: render.js fireScan)
    return Object.assign(out, { stoodFire: Render.burning(P), v: +P.speed.toFixed(2), over: g.screen === 'over' && document.getElementById('s-over').classList.contains('show'), n: P.wreck.nL, sub: document.getElementById('over-sub').textContent }); });
  T.check('a tyre on fire: its dot light red, blinking; its wheel off at a real knock: an empty ring', hot === 'hot' && off.miss === 'miss', `${hot} -> ${off.miss}`);
  T.check('its wheel off: no fire while the car still rolls, no ZAMENJAJ KOLO; the car stops, the whole car on fire: KONEC IGRE (a wheel came off)', off.wl === 2 && off.burn === 2 && !off.fire && off.stoodFire && !off.btn && off.over && off.n === 1 && /^(Odpadlo je kolo|A wheel came off)/.test(off.sub), JSON.stringify(off));
  T.check('upright: no page errors', !errors.length, errors.join(' | '));
  await ctx.close();
}
// 2. on its side
{
  const { page, errors, ctx } = await screen('on its side 640 x 360', { width: 640, height: 360 }, true);
  await page.screenshot({ path: 'test-results/kolibri-hud-side.png' }).catch(() => {});
  const sw = await page.evaluate(async () => { const g = window.__game, P = g.race.player, fr = () => new Promise(r => requestAnimationFrame(r)); P.kt.d[2] = 1; P.kt.hot = 2; Core.applyDamage(P, 0.009, -1, 0); g.sim(5, true); await fr(); await fr();
    const p = document.querySelector('#s-over .panel').getBoundingClientRect();
    return { over: g.screen === 'over', n: P.wreck.nL, inView: p.top >= 0 && p.left >= 0 && p.bottom <= innerHeight + 0.5 && p.right <= innerWidth + 0.5 }; });
  T.check('on its side: a burning tyre\'s wheel off at a real knock: KONEC IGRE, its panel all on the screen', sw.over && sw.n === 1 && sw.inView, JSON.stringify(sw));
  T.check('on its side: no page errors', !errors.length, errors.join(' | '));
  await ctx.close();
}
// 3. a computer: the tower in the middle
for (const vp of [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }]) {
  const { page, errors, ctx, L } = await screen(`a computer ${vp.width} x ${vp.height}`, vp, false);
  T.check(`a computer ${vp.width} x ${vp.height}: no page errors`, !errors.length, errors.join(' | '));
  await ctx.close();
}
// 4. the settings: a new player's defaults (Samo videz, Zgoraj); Časovna tabela's three; the old tower Ob zemljevidu
{
  const { page, errors, ctx } = await openGame(browser, srv.base + '/index.html', null, { width: 390, height: 844 }, { touch: true });
  const s = await page.evaluate(async () => { const g = window.__game; g.onAction('to-settings'); await new Promise(r => setTimeout(r, 300));
    const seg = (k) => [...document.querySelectorAll(`[data-set="${k}"] button`)].map(b => b.textContent.trim() + (b.classList.contains('sel') ? '*' : ''));
    return { dmg: g.S.damage, tower: g.S.tower, tw: seg('tower'), dm: seg('damage') }; });
  T.check('a new player: Poškodbe avtov Samo videz, Časovna tabela Zgoraj; its choices Izklop · Zgoraj · Ob zemljevidu', s.dmg === 1 && s.tower === 1 && s.tw.join(' ') === 'Izklop Zgoraj* Ob zemljevidu' && s.dm[1] === 'Samo videz*', JSON.stringify(s));
  T.check('settings: no page errors', !errors.length, errors.join(' | '));
  await ctx.close();
}
{   // an existing player with damage Vklop: moved once to Samo videz (tdgp-defaults-v5), then the choice is kept
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } }), page = await ctx.newPage();
  await page.addInitScript(() => { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', '1'); for (const k of ['tdgp-defaults-v2', 'tdgp-defaults-v3', 'tdgp-defaults-v4', 'tdgp-noadapt']) localStorage.setItem(k, '1'); localStorage.setItem('tdgp-menu', 'old'); localStorage.setItem('tdgp-settings', JSON.stringify({ damage: 2, tower: 1, sound: 0 })); } });
  await page.goto(srv.base + '/index.html'); await page.waitForFunction(() => window.__game, null, { timeout: 180000 });
  const a0 = await page.evaluate(() => window.__game.S.damage), a = await page.evaluate(() => { window.__game.onAction('to-settings'); document.querySelector('[data-set="damage"] button[data-v="2"]').click(); return window.__game.S.damage; });
  await page.reload(); await page.waitForFunction(() => window.__game, null, { timeout: 180000 });
  const b = await page.evaluate(() => window.__game.S.damage);
  T.check('an existing player: damage moved once to Samo videz, a choice after that kept', a0 === 1 && a === 2 && b === 2 && await page.evaluate(() => localStorage.getItem('tdgp-defaults-v5') === '1'));
  await ctx.close();
}
// 5. Ob zemljevidu: the old tower under the map, no row at the top, nothing moved down
{
  const { page, errors, ctx } = await openGame(browser, URL, { tower: 2, quality: 'low', shadows: 0 }, { width: 390, height: 844 }, { touch: true });
  await page.waitForFunction(() => window.__game.quick && window.__game.quick.done, null, { timeout: 240000 });
  const r = await page.evaluate(async () => { const g = window.__game; g.resume(); g.sim(1, true); await new Promise(r => setTimeout(r, 500)); const $ = (id) => document.getElementById(id);
    return { strip: getComputedStyle($('tw-strip')).display, tower: getComputedStyle($('h-tower')).display, rows: $('h-tower').querySelectorAll('.tw-r').length, top: $('h-main').getBoundingClientRect().top }; });
  T.check('Ob zemljevidu: the old tower under the map, no row at the top, the top left where it was', r.strip === 'none' && r.tower === 'flex' && r.rows > 3 && r.top < 20, JSON.stringify(r));
  T.check('Ob zemljevidu: no page errors', !errors.length, errors.join(' | '));
  await ctx.close();
}
await browser.close(); await srv.close();
T.done();
