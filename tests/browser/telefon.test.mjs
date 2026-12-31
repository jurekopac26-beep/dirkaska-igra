// Telefon (O-2-14, točka 7): the game as the Google Play version runs it, on a phone's profile, so that the phone build cannot fall apart
// unnoticed: a phone held upright (390 x 844, device pixel ratio 3, a touch screen, isMobile), the processor slowed four times (CDP
// Emulation.setCPUThrottlingRate 4), the game's own resolution adapting as on a phone (no tdgp-noadapt). Per track (the plain test circuit of
// tests/lib/proga.js and Toskana, not in the menu: opened by its link, ?track=):
//   1. the new menu loads and works by touch: no sideways scroll, the title's buttons on the screen; Single race · the quick
//      list · the track · Race! tapped (Toskana: the race opened by its link)
//   2. the race starts on that track and the player drives (after the flying start)
//   3. touch steering moves the car: left and right held (with the gas, two fingers) turn it each way (its heading)
//   4. 20 s of driving (the wall clock's) with the gas held and the steering tapped: the race goes on, the car moves, no page errors
//   5. the frames a second over those 20 s above the floor (MIN_FPS below, measured on main with a margin, lower on a slower machine: its speed
//      is measured in the same page right before and after the drive)
// The layout of the driving buttons on small phones and tablets, the brake and the pause: tests/browser/dotik.test.mjs (O-1-31, točka 9).
//   node tests/browser/telefon.test.mjs   (TRACKS=toskana: only these; FPS=1: only print the frames a second)
import { serve, launch, openGame, checker, PROGA, progaIme } from './lib.mjs';

const T = checker('telefon');
const srv = await serve();
const browser = await launch();
const TRACKS = (process.env.TRACKS || PROGA + ',toskana').split(',');
const W = 390, H = 844, DRIVE_S = 20;
// the floor of the frames a second (requestAnimationFrame callbacks over the 20 s), CPU 4x, software WebGL: measured on main 2. 12. 2026,
// cloud session, 6 runs: Toskana 5.9-7.3; Sosnová 29. 12. 2026: 7.6 (Toskana the same day 5.2); the floor about 0.4 of the lowest, as a CI machine can be twice as slow and
// more (TEST_SLOW). A change that halves the frames on a phone fails here; the distance and the race's seconds below are low for the same reason
const MIN_FPS = { [PROGA]: 3, toskana: 2.5 };
// The machine's speed (28. 12. 2026, docs/nestabilni-testi.md 30): the same commit had Jezero at 3.8 fps on one CI machine and 5.5 on another, so
// the floor goes by the machine and not only by the clock. Two fixed pieces of work that the game's code has no part in, ms (the mean, so that
// other programs' work counts too): a loop on the slowed processor and a drawing by the software WebGL. REF: a cloud session's machine,
// 28. 12. 2026 (Jezero 7-10 fps, Toskana 6-7 there); one slower on average lowers the floor by as much, at most to half (SLOWEST); a faster
// one leaves it. The game burning 200 ms more in every frame on that machine (Jezero 3.4 fps) fails, as it did with the fixed floor
const REF = { cpu: 32, gl: 29 }, SLOWEST = 0.5;
const speed = (page) => page.evaluate(() => {
  const mean = (n, f) => { f(); const t = performance.now(); for (let i = 0; i < n; i++) f(); return (performance.now() - t) / n; };   // (the first not counted: the game's own drawing still waits)
  let x = 0; const cpu = mean(24, () => { let a = 1; for (let i = 0; i < 5e6; i++) a = Math.imul(a ^ i, 16777619); x ^= a; });
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const gl = c.getContext('webgl2'), p = gl.createProgram(), px = new Uint8Array(4);
  for (const [t, src] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}'],
    [gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;out vec4 o;void main(){float a=gl_FragCoord.x;for(int i=0;i<40;i++)a=sin(a+gl_FragCoord.y);o=vec4(a);}']]) {
    const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
  }
  gl.linkProgram(p); gl.useProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('speed: ' + gl.getProgramInfoLog(p));
  const draw = mean(24, () => { gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); });
  gl.getExtension('WEBGL_lose_context').loseContext();
  return { cpu: +cpu.toFixed(1), gl: +draw.toFixed(1), x: x & 1 };
});

for (const id of TRACKS) {
  const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { track: id }, { width: W, height: H },
    { menu: true, touch: true, adaptive: true, context: { isMobile: true, deviceScaleFactor: 3 } });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i + 1, radiusX: 8, radiusY: 8, force: 1 })) });
  const mid = async (sel) => { const b = await page.locator(sel).boundingBox(); return b && [b.x + b.width / 2, b.y + b.height / 2]; };
  // game time (the race's clock): the slowed processor and software WebGL draw slowly, so a short wait is for the race's own seconds
  const gameWait = async (sec) => { const t0 = await page.evaluate(() => window.__game.race.time); return page.waitForFunction(([t0, s]) => window.__game.race.time >= t0 + s, [t0, sec], { timeout: 120000 }); };
  const car = () => page.evaluate(() => { const P = window.__game.race.player; return { x: +P.x.toFixed(1), z: +P.z.toFixed(1), h: +P.h.toFixed(3), v: +P.speed.toFixed(1), steer: +(P.steer || 0).toFixed(3), inSteer: Input.state.steer, thr: Input.state.thr }; });

  // 1. the new menu by touch
  await page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: 120000 });
  await page.waitForTimeout(500);
  const M = await page.evaluate(() => {
    const se = document.scrollingElement, root = document.getElementById('menu-host').shadowRoot, out = [];
    let n = 0;
    for (const b of root.querySelectorAll('button')) {
      const r = b.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || getComputedStyle(b).visibility === 'hidden') continue;
      n++; if (r.left < -1 || r.right > innerWidth + 1) out.push((b.dataset.act || b.className) + ' ' + [r.left, r.right].map(Math.round).join('-'));
    }
    return { sw: se.scrollWidth, cw: se.clientWidth, iw: innerWidth, n, out };
  });
  T.check(`${id}: the menu loaded, no sideways scroll, every button within the screen's width`, M.n > 0 && M.sw <= M.cw + 1 && !M.out.length, JSON.stringify(M));
  let menuOk = true; const why = [];
  // (Toskana is a test track, not in the menu: its race is opened by its link, ?proga=<id>; an ordinary track by Single race and the quick list behind the flag: its country, a country of several tracks lists them first. Race! goes straight to the race. The track loads slowly on the slowed processor)
  const LINK = await page.evaluate((id) => !!window.MENU.stanje(Core.TRACKS.find(d => d.id === id)), id), SH = '.izb-sheet';
  const land = progaIme('en', id).split(', ').pop(), n = await page.evaluate((c) => Core.TRACKS.filter(d => !d.variantOf && !window.MENU.stanje(d) && (d.en || d).name.endsWith(', ' + c)).length, land);
  const pot = LINK ? [] : ['[data-act="single"]', '[data-act="izbor"]', `${SH} [data-c="${land}"]`, ...(n === 1 ? [] : [`${SH} [data-t="${id}"]`]), `${SH} [data-race="${id}"]`].map(q => q + ' >> visible=true');
  if (LINK) await page.goto(srv.base + '/index.html?proga=' + id).catch((e) => { menuOk = false; why.push(e.message.split('\n')[0]); });
  if (LINK) await page.waitForFunction(() => window.__game, null, { timeout: 120000 }).catch(() => { });   // (the first world is built in steps, js/game.js boot: the game is there some time after the page has loaded)
  for (const sel of pot) {
    try {
      await page.waitForSelector(sel, { timeout: 60000 });
      await page.locator(sel).first().scrollIntoViewIfNeeded();
      const b = await page.locator(sel).first().boundingBox();
      if (!b || b.x < -1 || b.y < -1 || b.x + b.width > W + 1 || b.y + b.height > H + 1) { menuOk = false; why.push(sel + ' off the screen ' + JSON.stringify(b)); }
      await page.tap(sel, { timeout: 60000 }); await page.waitForTimeout(600);
    } catch (e) { menuOk = false; why.push(sel + ': ' + e.message.split('\n')[0]); break; }
  }
  T.check(LINK ? `${id}: not in the menu, opened by its link` : `${id}: Single race · the quick list · the country · the track's card · Race! tapped, each on the screen`, menuOk, why.join(' | '));

  // 2. the race on this track, in the player's hands
  const raced = menuOk && await page.waitForFunction((id) => { const g = window.__game, t = document.getElementById('touch'); return g.race && g.race.track.def.id === id && g.screen === 'none' && g.phase === 'racing' && !t.classList.contains('ap') && !t.classList.contains('off'); }, id, { timeout: 300000, polling: 500 }).then(() => true, () => false);
  T.check(`${id}: the race starts on the track, the player drives`, raced, raced ? '' : JSON.stringify(await page.evaluate(() => { const g = window.__game; return { screen: g.screen, phase: g.phase, track: g.race && g.race.track.def.id }; })));
  if (!raced) { T.check(`${id}: no page errors`, !errors.length, errors.slice(0, 5).join(' | ')); await ctx.close(); continue; }
  await gameWait(1.0);

  // 3. touch steering: left, then right, each with the gas (two fingers); the car's heading turns each way
  const [gas, left, right] = await Promise.all(['#c-gas', '#c-left', '#c-right'].map(mid));
  const onScreen = [gas, left, right].every(p => p && p[0] > 0 && p[0] < W && p[1] > 0 && p[1] < H);
  T.check(`${id}: the gas and the steering buttons on the screen`, onScreen, JSON.stringify({ gas, left, right }));
  if (onScreen) {
    // (heading h grows to the left or the right: the sign is read from the steer; what matters is that the two turns go opposite ways)
    await touch('touchStart', [gas]); await gameWait(0.6);
    const l0 = await car(); await touch('touchStart', [left, gas]); await gameWait(0.5); const l1 = await car(); await touch('touchEnd', []);
    await touch('touchStart', [gas]); await gameWait(0.3);
    const r0 = await car(); await touch('touchStart', [right, gas]); await gameWait(0.5); const r1 = await car(); await touch('touchEnd', []);
    const dl = l1.h - l0.h, dr = r1.h - r0.h;
    T.check(`${id}: left and right held by touch: the wheels turn each way and the car's heading follows`,
      l1.inSteer === -1 && l1.steer < 0 && r1.inSteer === 1 && r1.steer > 0 && Math.abs(dl) > 0.01 && Math.abs(dr) > 0.01 && Math.sign(dl) !== Math.sign(dr),
      JSON.stringify({ l0, l1, r0, r1, dl: +dl.toFixed(3), dr: +dr.toFixed(3) }));

    // 4.-5. 20 s of driving: the gas held, a tap of left or right every 2 s; the frames counted in the page
    const m0 = await speed(page), e0 = errors.length, s0 = await car(), t0 = await page.evaluate(() => { window.__tf = 0; const f = () => { window.__tf++; window.__tfId = requestAnimationFrame(f); }; window.__tfId = requestAnimationFrame(f); return window.__game.race.time; });
    const w0 = Date.now(); let dist = 0, last = s0;
    await touch('touchStart', [gas]);
    for (let k = 0; Date.now() - w0 < DRIVE_S * 1000; k++) {
      await page.waitForTimeout(1600);
      const side = k % 2 ? right : left; await touch('touchStart', [gas, side]); await page.waitForTimeout(250); await touch('touchStart', [gas]);
      const c = await car(); dist += Math.hypot(c.x - last.x, c.z - last.z); last = c;
    }
    await touch('touchEnd', []);
    const wall = (Date.now() - w0) / 1000, st = await page.evaluate(() => { cancelAnimationFrame(window.__tfId); const g = window.__game; return { frames: window.__tf, t: g.race.time, phase: g.phase, screen: g.screen, fin: [g.race.player.x, g.race.player.z, g.race.player.speed].every(Number.isFinite) }; });
    const m1 = await speed(page), slow = (m0.cpu + m1.cpu) / REF.cpu / 4 + (m0.gl + m1.gl) / REF.gl / 4;   // (1: as REF's machine; 2: half its speed)
    const fps = st.frames / wall, gameS = st.t - t0, floor = (MIN_FPS[id] || 3) * Math.max(SLOWEST, Math.min(1, 1 / slow));
    console.log(`  ${id}: the machine ${slow.toFixed(2)}x slower than the reference (cpu ${m0.cpu}, ${m1.cpu} ms; gl ${m0.gl}, ${m1.gl} ms), the floor ${floor.toFixed(1)} fps`);
    console.log(`  ${id}: ${fps.toFixed(1)} fps over ${wall.toFixed(1)} s, ${gameS.toFixed(1)} s of the race, ${dist.toFixed(0)} m`);
    T.check(`${id}: ${DRIVE_S} s of driving by touch: the race goes on, the car moves, no page errors meanwhile`,
      st.fin && st.phase !== 'grid' && gameS > 1.5 && dist > 10 && errors.length === e0, JSON.stringify({ st, gameS: +gameS.toFixed(1), dist: Math.round(dist), errors: errors.slice(e0, e0 + 3) }));
    if (!process.env.FPS) T.check(`${id}: frames a second over the drive at least ${MIN_FPS[id] || 3}, less on a slower machine (CPU 4x, ${W}x${H} @3x)`, fps >= floor, `${fps.toFixed(1)} fps, the floor here ${floor.toFixed(2)}`);
  }
  T.check(`${id}: no page errors`, !errors.length, errors.slice(0, 5).join(' | '));
  await ctx.close();
}

await browser.close(); await srv.close();
T.done();
