// Test s prijatelji (js/tester.js; docs/test-s-prijatelji.md; the user's wish of 12. 11. 2026): the game sends nothing without ?tester=<code>,
// nothing in a test's browser (navigator.webdriver) even with a code, unless the test says so (window.__testerTest). With it: ?tester=t1 asks
// once (the notice), Ne keeps it off and is remembered (no asking again), a new code asks again, Strinjam se sends a visit's start (code T1, the
// device, the stamp), a race started and left for the title sends the race (track, mode, weather, seconds, zapustil), one driven to the line
// sends cilj and the place; a reload with no code
// counts on (the consent kept); ?tester=off forgets it. The counter's address answered here (page.route): nothing leaves the machine.
// The clicks (29. 12. 2026, part 3): no listener without a code or before the yes; a yes to the old notice is not one to the clicks (asked once
// more, Ne keeps the old counting only); real clicks sent as [number, second, screen, button], a typed name never, the race's taps (the track, the HUD's buttons but the pause) never, 600 a
// visit, 20 a packet, the rest when the page hides; a server that fails, is gone or does not know them never stops the game.
//   node tests/browser/tester.test.mjs [kliki: part 3 only]
import { serve, launch, openGame, startTrack, driveToResults, checker } from './lib.mjs';

const T = checker('tester');
const srv = await serve();
// (no way out to the web: a keepalive sent as a page closes is not caught by ctx.route, and the real counter takes localhost)
const browser = await launch(['--proxy-server=http://127.0.0.1:9']);
const HOST = 'https://stevec.rra-test.workers.dev/', SAMO = process.argv[2] === 'kliki';
// (the listeners of js/tester.js on the window counted: its click handler is named klik)
const STEJ = () => { const f = window.addEventListener; window.__klik = 0; window.addEventListener = function (t, h, o) { if (t === 'click' && h && h.name === 'klik') window.__klik++; return f.call(this, t, h, o); }; };
// (the clicks' own timer, klikiPoslji every 20 s, held: a packet of its own in the middle of a check would come or not by the machine's speed;
// its call is made by the test instead)
const URA = () => { const f = window.setInterval; window.__kura = null; window.setInterval = function (h, ms, ...r) { if (h && h.name === 'klikiPoslji') { window.__kura = { h, ms }; return 0; } return f.call(this, h, ms, ...r); }; };
try {
  if (!SAMO) {
  // 1. no code, and a code in a test's browser without __testerTest: nothing sent, off, no notice
  for (const q of ['', '?tester=T1']) {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html' + q, {}, undefined, { init: STEJ });
    let n = 0; await ctx.route(HOST + '**', (r) => { n++; r.fulfill({ status: 204 }); });
    await page.waitForFunction(() => window.__game.screen === 'title', null, { timeout: 180000 });
    await startTrack(page, 'jezero'); await page.evaluate(() => window.__game.onAction('to-title')); await page.waitForTimeout(300);
    const s = await page.evaluate(() => ({ on: Tester.on, sent: Tester.state().sent.length, klik: window.__klik, ask: !!document.getElementById('tester-ok'), st: localStorage.getItem('rra-tester') }));
    T.check('index.html' + (q || ' (no code)') + ' in a test\'s browser: off, nothing sent, no notice, nothing kept, no click listener', !s.on && !s.sent && s.klik === 0 && !n && !s.ask && s.st === null, JSON.stringify({ s, n }));
    T.check('no errors' + (q ? ' (' + q + ')' : ''), errors.length === 0, errors.join(' | '));
    await ctx.close();
  }

  // 2. the tester's own: __testerTest set before the game's scripts
  const got = [];
  const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { length: 'short' }, undefined, { init: () => { window.__testerTest = 1; } });
  await ctx.route(HOST + '**', (r) => { const b = r.request().postData(); try { got.push(JSON.parse(b)); } catch (_) { got.push({ bad: b }); } r.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*' } }); });
  await page.evaluate(() => localStorage.removeItem('rra-tester'));
  const open = async (q) => { await page.goto(srv.base + '/index.html' + q, { timeout: 180000 }); await page.waitForFunction(() => window.__game && window.__game.screen === 'title', null, { timeout: 180000 }); await page.waitForTimeout(200); };
  const st = () => page.evaluate(() => ({ on: Tester.on, ask: !!document.getElementById('tester-ok'), kept: JSON.parse(localStorage.getItem('rra-tester') || 'null'), s: Tester.state() }));

  await open('?tester=t1');
  let a = await st();
  T.check('?tester=t1: the notice (code T1), still off, nothing sent', a.ask && !a.on && got.length === 0
    && /T1/.test(await page.textContent('#tester-ok')) && /Brez imen, brez IP in brez piškotkov/.test(await page.textContent('#tester-ok')), JSON.stringify(a));
  await page.click('#tester-ne'); await page.waitForTimeout(150);
  a = await st();
  T.check('Ne: the notice gone, off, nothing sent, the no remembered', !a.ask && !a.on && got.length === 0 && a.kept && a.kept.koda === 'T1' && a.kept.ok === false, JSON.stringify(a));
  await open('?tester=T1');
  a = await st();
  T.check('?tester=T1 again after Ne: no asking again, off, nothing sent', !a.ask && !a.on && got.length === 0, JSON.stringify(a));

  await open('?tester=T2');
  a = await st();
  T.check('a new code (T2): asks again', a.ask && !a.on, JSON.stringify(a));
  await page.click('#tester-da'); await page.waitForTimeout(300);
  a = await st();
  const s0 = got.find((e) => e.t === 'start');
  T.check('Strinjam se: on, the visit\'s start sent (code T2, a visit id, the device: namizje, Linux, Chrome; the stamp)', a.on && !a.ask && a.kept.ok === true && s0
    && s0.k === 'T2' && /^[\w-]{8,40}$/.test(s0.s) && s0.naprava === 'namizje' && s0.os && s0.brskalnik && s0.zig === 'lokalno' && s0.s === a.s.seja, JSON.stringify({ a, got }));

  await startTrack(page, 'jezero');
  a = await st();
  T.check('a race started: open on the track, the mode and the weather (nothing sent yet)', a.s.dirka && a.s.dirka.proga === 'jezero' && a.s.dirka.nacin && a.s.dirka.vreme && !got.some((e) => e.t === 'dirka'), JSON.stringify(a.s));
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.__game.onAction('to-title')); await page.waitForTimeout(300);
  const d = got.find((e) => e.t === 'dirka');
  T.check('left for the title: the race sent (jezero, its mode and weather, seconds, zapustil, the car, the place at leaving or none, the seconds on the track), none open', d && d.k === 'T2' && d.s === s0.s && d.proga === 'jezero' && d.nacin === a.s.dirka.nacin
    && d.vreme === a.s.dirka.vreme && d.trajanje > 0.5 && d.izid === 'zapustil' && (d.mesto === null || (Number.isInteger(d.mesto) && d.mesto >= 1))
    && typeof d.avto === 'string' && d.avto.length > 0 && d.avto === a.s.dirka.avto && d.cp >= 1 && d.cm >= 0 && d.cg === 0 && !(await st()).s.dirka, JSON.stringify(d));
  // (the race to the line starts with Odpadlo kolo: Dirka teče naprej (S.wheelOver 0, the race's own rule; the setting back at once), as in
  // lang.test.mjs: under the wheel rule a race on the autopilot can end with a wheel off or the engine dead, KONEC IGRE, and the results never come)
  await page.evaluate(() => { window.__game.S.wheelOver = 0; }); await startTrack(page, 'jezero'); await page.evaluate(() => { window.__game.S.wheelOver = 1; }); await driveToResults(page);
  const c = got.filter((e) => e.t === 'dirka')[1];
  T.check('a race driven to the line: sent at the results (jezero, cilj, the place 1..n, the car)', c && c.proga === 'jezero' && c.izid === 'cilj' && Number.isInteger(c.mesto) && c.mesto >= 1 && c.trajanje > 0 && c.avto, JSON.stringify(c));
  T.check('only the known fields sent (no names, no address, no time of the device)', got.every((e) => Object.keys(e).every((k) => ['k', 's', 't', 'zig', 'naprava', 'os', 'brskalnik', 'proga', 'nacin', 'vreme', 'trajanje', 'izid', 'mesto', 'avto', 'cp', 'cm', 'cg', 'kl'].includes(k))), JSON.stringify(got));

  got.length = 0;
  await open('');
  a = await st();
  T.check('a reload with no code: counts on with the kept code (a new visit: start, T2), no notice', a.on && !a.ask && got.some((e) => e.t === 'start' && e.k === 'T2'), JSON.stringify({ a, got }));
  got.length = 0;
  await page.goto(srv.base + '/garaza.html', { timeout: 180000 }); await page.waitForTimeout(800);
  a = await page.evaluate(() => ({ on: Tester.on, s: Tester.state() }));
  T.check('the garage (garaza.html): counts too, the time in the garage', a.on && a.s.kje === 'garaza' && got.some((e) => e.t === 'start' && e.k === 'T2' && e.zig === 'garaza'), JSON.stringify({ a, got }));
  got.length = 0;
  await open('?tester=off');
  a = await st();
  T.check('?tester=off: forgotten, off, nothing sent', !a.on && a.kept === null && !a.ask, JSON.stringify(a));
  await open('');
  a = await st();
  T.check('then with no code: off, nothing sent', !a.on && !a.ask && got.filter((e) => e.t !== 'end').length === 0, JSON.stringify({ a, got }));
  T.check('no errors (the tester\'s own)', errors.length === 0, errors.join(' | '));
  await ctx.close();
  }

  // 3. the clicks: real presses of the page's own buttons
  {
    const got = []; let streznik = 'ok';
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { length: 'short' }, { width: 844, height: 390 }, { init: `window.__testerTest = 1; (${STEJ})(); (${URA})();` });
    await ctx.route(HOST + '**', (r) => { got.push(JSON.parse(r.request().postData())); if (streznik === 'brez') return r.abort(); r.fulfill({ status: streznik === 'ok' ? 204 : streznik, headers: { 'Access-Control-Allow-Origin': '*' } }); });
    const open = async (q) => { await page.goto(srv.base + '/index.html' + q); await page.waitForFunction(() => window.__game && window.__game.screen === 'title', null, { timeout: 180000 }); };
    const st = () => page.evaluate(() => ({ on: Tester.on, ask: !!document.getElementById('tester-ok'), klik: window.__klik, kept: JSON.parse(localStorage.getItem('rra-tester') || 'null'), s: Tester.state() }));
    const tap = async (a) => { await page.locator(`[data-act="${a}"]:visible`).first().click(); await page.waitForTimeout(60); };
    const skrij = (v) => page.evaluate((v) => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, v);
    const kliki = () => got.filter((e) => e.t === 'kliki'), kl = () => kliki().flatMap((e) => e.kl);
    // (hidden: the clicks first, then the end; the end here, so are the clicks before it)
    const konci = () => got.filter((e) => e.t === 'end').length;
    const poslji = async () => { const n = konci(); await skrij('hidden'); await skrij('visible'); for (let i = 0; i < 100 && konci() === n; i++) await page.waitForTimeout(50); await page.waitForTimeout(150); };

    // the yes to the notice of 12. 11.: the old counting goes on, asked once more; Ne: no clicks, no asking again
    await page.evaluate(() => localStorage.setItem('rra-tester', JSON.stringify({ koda: 'T3', ok: true, t: 1 })));
    got.length = 0; await open('');
    let a = await st();
    const besedilo = await page.textContent('#tester-ok');
    T.check('an old yes: the old counting goes on, asked about the clicks (named), no click listener yet', a.on && a.ask && !a.s.kliki && a.klik === 0 && got.some((e) => e.t === 'start') && /Tudi klike v menijih: kateri gumb/.test(besedilo) && /novo/.test(besedilo), JSON.stringify(a));
    await page.click('#tester-ne'); await tap('to-settings'); await tap('settings-done'); await poslji();
    a = await st();
    T.check('... Ne: the game goes on, the old counting stays, no click kept or sent', a.on && !a.ask && !a.s.kliki && a.klik === 0 && a.s.vrsta.length === 0 && kliki().length === 0 && got.some((e) => e.t === 'end') && a.kept.ok === true && a.kept.kliki === false, JSON.stringify(a));
    await open(''); a = await st();
    T.check('... Ne remembered: no asking again, still no clicks', a.on && !a.ask && !a.s.kliki && a.klik === 0, JSON.stringify(a));

    // a new tester before the answer: nothing; after the yes: the clicks
    await page.evaluate(() => { localStorage.removeItem('rra-tester'); sessionStorage.removeItem('rra-tester-seja'); });
    await open('?tester=T4'); got.length = 0; a = await st();
    T.check('a new code before the answer: off, no click listener, the notice names the clicks and what is never sent', !a.on && a.ask && a.klik === 0 && /Tudi klike v menijih: kateri gumb/.test(await page.textContent('#tester-ok')) && /Ne pošilja besedila, ki ga vpišeš/.test(await page.textContent('#tester-ok')), JSON.stringify(a));
    await page.click('#tester-da'); await tap('to-settings');
    // a name typed and the field pressed: never. (The field brought into view; its label's press is no button either)
    const IME = 'Skrivno Ime'; await page.locator('#set-name').scrollIntoViewIfNeeded().catch(() => { });
    const polje = await page.evaluate(() => { const e = document.getElementById('set-name'); for (let p = e; p; p = p.parentElement) { if (p.hidden) p.hidden = false; if (p.tagName === 'DETAILS') p.open = true; } return !!e.getClientRects().length; });
    if (polje) { await page.click('#set-name', { force: true }); await page.fill('#set-name', ''); await page.keyboard.type(IME); } else await page.evaluate((v) => { const e = document.getElementById('set-name'); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, IME);
    await tap('settings-done'); await tap('to-car'); await tap('car-next');
    a = await st();
    T.check('Strinjam se: one click listener; the presses wait in the row by screen and button', a.s.kliki && a.klik === 1 && a.kept.kliki === true && JSON.stringify(a.s.vrsta.map((x) => x[2] + ' ' + x[3])) === JSON.stringify(['title act:to-settings', 'settings act:settings-done', 'title act:to-car', 'car act:car-next']), JSON.stringify(a.s.vrsta));
    await poslji();
    T.check('hidden: the packet sent before the end, the numbers 1 .. 4, whole seconds, the row empty', kl().length === 4 && kl().every((x, i) => x.length === 4 && x[0] === i + 1 && Number.isInteger(x[1]) && x[1] >= 0 && x[1] < 600)
      && got.findIndex((e) => e.t === 'kliki') < got.findIndex((e) => e.t === 'end') && (await st()).s.vrsta.length === 0, JSON.stringify(got));
    T.check('... only code, visit, kind and clicks in it; the typed name nowhere (typed into the field: ' + polje + ')', kliki().every((e) => Object.keys(e).sort().join() === 'k,kl,s,t') && !/Skrivno|Ime/.test(JSON.stringify(got)), JSON.stringify(got));
    // a press made by a script, or by the keyboard: not one of a pointer
    await page.evaluate(() => document.querySelector('[data-act="car-next"]').click());
    T.check('a press made by a script: not recorded', (await st()).s.vrsta.length === 0);
    got.length = 0; await tap('car-next');
    const ura = await page.evaluate(() => { const u = window.__kura; if (u) u.h(); return u && u.ms; });
    for (let i = 0; i < 100 && !kliki().length; i++) await page.waitForTimeout(50);
    T.check('the timer (20 s): the row sent with the page still open', ura === 20000 && kl().length === 1 && kl()[0][0] === 5 && kl()[0][3] === 'act:car-next' && konci() === 0 && (await st()).s.vrsta.length === 0, JSON.stringify({ ura, got }));

    // the race: the presses on the track and on the HUD's buttons stay out, the pause's is kept, nothing sent while driving. The HUD's buttons: the
    // custom stop's panel (#h-stop: a tyre, POTRDI), real presses that the game takes; toskana, as jezero has no pits. On the autopilot to the way in
    await startTrack(page, 'toskana'); got.length = 0; const pred = (await st()).s.klikov;
    await page.evaluate(() => { for (let i = 0; i < 25; i++) window.dispatchEvent(new Event('touchstart')); });
    for (let i = 0; i < 4; i++) await page.mouse.click(120 + i * 180, 300);
    a = await st();
    T.check('driving: presses on the track and its controls not recorded, nothing sent', a.s.dirka && a.s.vrsta.length === 0 && a.s.klikov === pred && kliki().length === 0, JSON.stringify(a.s.vrsta));
    await page.evaluate(() => { const g = window.__game, P = g.race.player, pit = g.race.track;
      for (let k = 0; k < 8000 && !g.pitStop.on; k++) { if (!P.inPit && !pit.pitAt(P.q.s) && !P.pitWant && !g.pitAuto.st) P.pitWant = true; if (P.inPit || g.pitAuto.st) g.sim(1 / 60, false, 0, 0); else g.sim(0.1, true); } });
    const hud = () => page.evaluate(() => { const g = window.__game; return { on: g.pitStop.on, ok: g.pitStop.ok, ty: g.pitStop.sel && g.pitStop.sel.ty, plan: g.pitStop.plan && g.pitStop.plan.ty, screen: g.screen }; });
    const h0 = await hud(); await page.click('#h-stop [data-r="ty"] [data-v="H"]', { timeout: 20000 });
    const h1 = await hud(); await page.click('#h-stop .sp-ok', { timeout: 20000 });
    const h2 = await hud(); a = await st();
    T.check('driving: the HUD\'s buttons pressed (the custom stop: the hard tyres, POTRDI; the game took both): not recorded, nothing sent', h0.on && h0.ty !== 'H' && h1.on && h1.ty === 'H' && h2.ok && h2.plan === 'H' && h2.screen === 'none'
      && a.s.dirka && a.s.vrsta.length === 0 && a.s.klikov === pred && kliki().length === 0, JSON.stringify({ h0, h1, h2, vrsta: a.s.vrsta, klikov: [pred, a.s.klikov] }));
    await page.click('#btn-pause'); await poslji();
    T.check('... the pause\'s button: recorded, sent when the race stands', JSON.stringify(kl().map((x) => [x[0], x[2], x[3]])) === JSON.stringify([[pred + 1, 'voznja', 'btn-pause']]), JSON.stringify(got));
    await page.evaluate(() => window.__game.onAction('to-title')); await page.waitForTimeout(200);

    // the bounds: the visit's click 600 the last one; at most 20 in a packet
    await page.evaluate(() => { const v = JSON.parse(sessionStorage.getItem('rra-tester-seja')); v.n = 574; sessionStorage.setItem('rra-tester-seja', JSON.stringify(v)); });
    got.length = 0;
    for (let i = 0; i < 15; i++) { await page.locator('[data-act="to-settings"]:visible').first().click(); await page.locator('[data-act="settings-done"]:visible').first().click(); }
    await poslji();
    const N = kl().map((x) => x[0]);
    T.check('30 presses from 574 on: 575 .. 600 sent, no more; at most 20 in a packet, under 2048 characters', N.length === 26 && N[0] === 575 && N[25] === 600 && kliki().every((e) => e.kl.length <= 20 && JSON.stringify(e).length < 2048), JSON.stringify(N));

    // no network, a server that fails, a server without the clicks: the game goes on
    // (a fresh visit: the last one is at its 600; from a page without the counter, as leaving the game writes the visit once more)
    await page.goto(srv.base + '/privacy.html'); await page.evaluate(() => sessionStorage.removeItem('rra-tester-seja')); await open('');
    // (the clicks sent compared one by one: each once, in its own packet, a lost one never again; after a 400 only the first two)
    let n0 = 0;
    for (const [x, ime] of [['brez', 'no network'], [500, 'the server fails (500)'], [400, 'an old server that does not know the clicks (400)']]) {
      const par = (n) => [[n, 'title', 'act:to-settings'], [n + 1, 'settings', 'act:settings-done']], paketi = () => JSON.stringify(kliki().map((e) => e.kl.map((k) => [k[0], k[2], k[3]])));
      streznik = x; got.length = 0; await tap('to-settings'); await tap('settings-done'); await poslji(); const p1 = paketi();
      await tap('to-settings'); await tap('settings-done'); await poslji(); const p2 = paketi();
      a = await st();
      T.check(ime + ': the game goes on, ' + (x === 400 ? 'no more clicks sent, the old counting stays' : 'the next clicks sent'), (await page.evaluate(() => window.__game.screen)) === 'title' && a.on && a.s.vrsta.length === 0
        && p1 === JSON.stringify([par(n0 + 1)]) && p2 === JSON.stringify(x === 400 ? [par(n0 + 1)] : [par(n0 + 1), par(n0 + 3)]) && konci() === 2, JSON.stringify(got));
      n0 += 4;
    }
    const napake = errors.filter((e) => !/stevec\.rra-test|Failed to load resource/.test(e));
    T.check('no errors of the game (the clicks)', napake.length === 0, napake.join(' | '));
    await ctx.close();
  }
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close(); await srv.close();
}
T.done();
