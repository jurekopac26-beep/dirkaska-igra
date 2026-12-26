// @run 200 s
// @run with ^js/input\.js$|^css/style\.css$|^index\.html$
// Upravljanje na dotik (O-1-31, točka 9) on a small phone (320 x 568, both ways) and a tablet (768 x 1024, both ways), a touch screen
// (hasTouch, isMobile), the default controls (Nastavitve · Kontrole: Gumbi):
//   1. the menu by taps: Single race (straight to the tracks) · Race! from the new menu, each tapped button on the screen
//   2. in the race (once the player drives, after the flying start): the driving buttons (left, right, brake, gas), the pause and the flag
//      on the screen, big enough for a finger, apart from each other and from the HUD, each the topmost element at its middle (nothing over it)
//   3. touches held on the buttons (CDP touch events, as a finger): the brake slows the car, the gas speeds it up, left and right (with the
//      gas, two fingers) turn the wheels each way; the touch let go: nothing pressed
//   4. the pause by a tap: the pause screen, Nadaljuj on the screen; Nadaljuj tapped: the race again
//   node tests/browser/dotik.test.mjs   (SIZES=320x568,1024x768: only these)
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('dotik');
const srv = await serve();
const browser = await launch();
const SIZES = (process.env.SIZES || '320x568,568x320,768x1024,1024x768').split(',').map(s => s.split('x').map(Number));
const DRIVE = ['c-left', 'c-right', 'c-brake', 'c-gas'], TAPS = ['btn-pause', 'nk-fl'];

// the boxes on show: the HUD's, the touch layer's, the pause, the flag and the rescue (each [left, top, right, bottom]); for the driving
// buttons, the pause and the flag the element found at their middle, and their overlaps with all the others (one inside another not counted)
const LAYOUT = ([drive, taps]) => {
  const box = {}, shown = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.05) return false; } return true; };
  for (const e of document.querySelectorAll('#hud [id], #touch [id], #btn-pause, #btn-rescue, #nk-fl')) {
    const b = e.getBoundingClientRect(); if (b.width < 1 || b.height < 1 || !shown(e)) continue;
    box[e.id] = [b.left, b.top, b.right, b.bottom].map(Math.round);
  }
  const inside = (a, b) => a[0] >= b[0] && a[1] >= b[1] && a[2] <= b[2] && a[3] <= b[3], ov = [], top = {}, out = [], small = [];
  for (const m of [...drive, ...taps]) {
    const a = box[m]; if (!a) continue;
    if (a[0] < 0 || a[1] < 0 || a[2] > innerWidth || a[3] > innerHeight) out.push(m);
    if (Math.min(a[2] - a[0], a[3] - a[1]) < (drive.includes(m) ? 60 : 40)) small.push(m);
    const el = document.getElementById(m), at = document.elementFromPoint((a[0] + a[2]) / 2, (a[1] + a[3]) / 2);
    top[m] = at === el || el.contains(at) ? 'ok' : at ? (at.id || at.tagName + '.' + at.className) : 'none';
    for (const k in box) { if (k === m) continue; const b = box[k]; if (inside(a, b) || inside(b, a)) continue; const x = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), y = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); if (x > 0 && y > 0) ov.push([m, k].sort().join(' x ')); }
  }
  return { box, ov: [...new Set(ov)], out, small, top, mode: Input.mode };
};

for (const [w, h] of SIZES) {
  const tag = `${w}x${h}`;
  // (an open road, named: its flying start hands the car over at speed. A circuit has
  // the race weekend's calendar first (menu-2 5a) and a standing start, on which the wheels spin at full throttle for seconds)
  const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { track: 'ghoufi' }, { width: w, height: h }, { menu: true, touch: true, context: { isMobile: true } });
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i + 1, radiusX: 8, radiusY: 8, force: 1 })) });
  const mid = (b) => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
  // game time on (the race's clock): software WebGL draws slowly, so the wait is for the race's own seconds, not the wall clock's
  const gameWait = async (sec) => { const t0 = await page.evaluate(() => window.__game.race.time); return page.waitForFunction(([t0, s]) => window.__game.race.time >= t0 + s, [t0, sec], { timeout: 120000 }); };
  const car = () => page.evaluate(() => { const P = window.__game.race.player, I = Input.state; return { v: +P.speed.toFixed(2), steer: +(P.steer || 0).toFixed(3), thr: I.thr, brk: I.brk, inSteer: I.steer }; });

  // 1. the menu by taps
  let menuOk = true, menuWhy = [];
  for (const act of ['single', 'race-single']) {
    const sel = `[data-act="${act}"] >> visible=true`;
    try {
      await page.waitForSelector(sel, { timeout: 30000 });
      // (the screen slides into place: measured once its entrance is over, not on the way)
      await page.locator(sel).first().evaluate(async (el) => {
        for (let n = el; n; n = n.parentElement) await Promise.all(n.getAnimations().filter(a => isFinite(a.effect.getComputedTiming().endTime)).map(a => a.finished.catch(() => {})));
      });
      const b = await page.locator(sel).first().boundingBox();
      if (!b || b.x < 0 || b.y < 0 || b.x + b.width > w + 1 || b.y + b.height > h + 1) { menuOk = false; menuWhy.push(act + ' off the screen ' + JSON.stringify(b)); }
      await page.tap(sel, { timeout: 30000 }); await page.waitForTimeout(400);
    } catch (e) { menuOk = false; menuWhy.push(act + ': ' + e.message.split('\n')[0]); break; }
  }
  let raced = false;
  if (menuOk) raced = await page.waitForFunction(() => window.__game.race && window.__game.screen === 'none' && window.__game.phase === 'racing' && !document.getElementById('touch').classList.contains('ap') && !document.getElementById('touch').classList.contains('off'), null, { timeout: 240000 }).then(() => true, () => false);
  T.check(`${tag}: the menu by taps (Single race · Race!), each button on the screen; the race runs, the player drives`, menuOk && raced, menuWhy.join(' | ') || (raced ? '' : 'no race in the player\'s hands'));
  if (!raced) { await ctx.close(); continue; }
  await gameWait(1.5);   // (the start's messages away)

  // 2. the layout
  const L = await page.evaluate(LAYOUT, [DRIVE, TAPS]);
  const has = [...DRIVE, ...TAPS].filter(k => !L.box[k]);
  T.check(`${tag}: the driving buttons (left, right, brake, gas), the pause and the flag on show (Gumbi)`, !has.length && L.mode === 'buttons', JSON.stringify({ missing: has, mode: L.mode }));
  T.check(`${tag}: each of them whole on the screen, big enough for a finger (driving 60 px, pause and flag 40 px)`, !L.out.length && !L.small.length, JSON.stringify({ out: L.out, small: L.small, box: Object.fromEntries([...DRIVE, ...TAPS].map(k => [k, L.box[k]])) }));
  T.check(`${tag}: none of them over another or over the HUD`, !L.ov.length, JSON.stringify(L.ov.map(p => p + ' ' + p.split(' x ').map(k => JSON.stringify(L.box[k])).join(' '))));
  T.check(`${tag}: each the topmost element at its middle (a touch there reaches it)`, Object.values(L.top).every(v => v === 'ok'), JSON.stringify(L.top));

  // 3. touches held: the brake, the gas, left and right with the gas, then let go
  if (!has.length) {
    const [gas, brake, left, right] = ['c-gas', 'c-brake', 'c-left', 'c-right'].map(k => mid(L.box[k]));
    // (going: the flying start hands the car over at speed; first a little gas, so the brake has something to slow)
    await touch('touchStart', [gas]); await gameWait(1.0); await touch('touchEnd', []);
    const b0 = await car(); await touch('touchStart', [brake]); await gameWait(1.0); const b1 = await car(); await touch('touchEnd', []);
    T.check(`${tag}: the brake held: braking, the car slows`, b1.brk === 1 && b1.thr === 0 && b1.v < b0.v - 1, JSON.stringify({ b0, b1 }));
    const g0 = await car(); await touch('touchStart', [gas]); await gameWait(1.5); const g1 = await car(); await touch('touchEnd', []);
    T.check(`${tag}: the gas held: full throttle, the car speeds up`, g1.thr === 1 && g1.brk === 0 && g1.v > g0.v + 1, JSON.stringify({ g0, g1 }));
    await touch('touchStart', [left, gas]); await gameWait(0.4); const l1 = await car(); await touch('touchEnd', []);
    await gameWait(0.3);
    await touch('touchStart', [right, gas]); await gameWait(0.4); const r1 = await car(); await touch('touchEnd', []);
    T.check(`${tag}: left and right held (with the gas, two fingers): the wheels turned each way`, l1.inSteer === -1 && l1.steer < 0 && l1.thr === 1 && r1.inSteer === 1 && r1.steer > 0 && r1.thr === 1, JSON.stringify({ l1, r1 }));
    await gameWait(0.2); const z = await car();
    const lit = await page.evaluate((d) => d.filter(k => document.getElementById(k).classList.contains('on')), DRIVE);
    T.check(`${tag}: the fingers off: nothing pressed, no button lit`, z.thr === 0 && z.brk === 0 && z.inSteer === 0 && !lit.length, JSON.stringify({ z, lit }));
  }

  // 4. the pause by a tap, Nadaljuj by a tap
  await page.tap('#btn-pause');
  const paused = await page.waitForFunction(() => window.__game.screen === 'pause', null, { timeout: 10000 }).then(() => true, () => false);
  const nb = paused ? await page.locator('#s-pause [data-act="resume"]').boundingBox() : null;
  T.check(`${tag}: the pause button tapped: the pause, Nadaljuj on the screen`, paused && !!nb && nb.x >= 0 && nb.y >= 0 && nb.x + nb.width <= w + 1 && nb.y + nb.height <= h + 1, JSON.stringify({ paused, nb }));
  if (paused) {
    await page.tap('#s-pause [data-act="resume"]');
    const back = await page.waitForFunction(() => window.__game.screen === 'none', null, { timeout: 10000 }).then(() => true, () => false);
    const t0 = await page.evaluate(() => window.__game.race.time), on = back && await gameWait(0.3).then(() => true, () => false);
    T.check(`${tag}: Nadaljuj tapped: the race goes on`, back && on, JSON.stringify({ back, on, t0 }));
  }
  T.check(`${tag}: no page errors`, !errors.length, errors.slice(0, 5).join(' | '));
  await ctx.close();
}

await browser.close(); await srv.close();
T.done();
