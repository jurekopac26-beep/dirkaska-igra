// Telefon: polne sence ob trajnem presežku moči in svet stopnjo nižje ob trajni počasnosti (decision of 22. 12. 2026,
// docs/telefon-sence-svet.md). adaptive() (js/game.js) is fed made-up 2 s windows (window.__game.adaptFeed: frames of so many ms, so many
// ms of the frame's own work), so the rules are checked as written, whatever the test machine's own speed (software WebGL is slow):
//   A. a phone (the pointer coarse), Jezero: the cheaper shadows to start with; windows without a surplus (the frame's own work over
//      8 ms) never ask for the full ones; 30 windows with one in a row do, carried out only at a break (the pause); the first window after
//      the step is not judged, one short window is forgiven, two in a row take them away at the next break for the rest of the visit.
//      Then 15 windows at the floor of every cheap lever: 'Samodejno' a tier lower, the world on the screen as built; Znova builds it
//      at the lower tier and the race runs
//   B. a phone, Toskana, podrobnosti Visoka (the player's own): the full shadows gone after one window under 50 frames a second; no
//      tier lowered however long it is slow; the player's own Sence: never the full ones by themselves
//   C. a computer (the pointer fine): no full shadows by this rule (it has its own, 'up'); the count of slow windows starts again
//      once everything is whole
//   node tests/browser/sence-svet.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('sence-svet');
const srv = await serve();
const browser = await launch();
const PHONE = { touch: true, adaptive: true, context: { isMobile: true, deviceScaleFactor: 1 } };   // (the pixel ratio 1: the rules, not the picture, are tested)
const A = (page) => page.evaluate(() => window.__game.adapt);
const feed = (page, ms, busy, n) => page.evaluate(([ms, busy, n]) => { window.__game.adaptFeed(ms, busy, n); return window.__game.adapt; }, [ms, busy, n || 1]);
const brk = async (page) => {   // a break: the pause and back
  await page.evaluate(() => { const g = window.__game; g.pause(); g.resume(); });
  return A(page);
};
const full = async (page) => { await feed(page, 16.7, 4, 30); return brk(page); };

// A. a phone, Jezero
{
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { track: 'jezero' }, { width: 390, height: 844 }, PHONE);
  await page.evaluate(() => window.__game.adaptFeed(16.7, 12, 1));   // (from here only the made-up windows count)
  await startTrack(page, 'jezero');
  let a = await A(page);
  const tier0 = a.tier;
  T.check('A: a phone starts with the cheaper shadows', a.shadowsOn && a.lite && !a.full, JSON.stringify(a));
  T.check('A: the world built at the tier of Samodejno', a.worldTier === tier0, JSON.stringify(a));
  a = await feed(page, 16.7, 12, 40);
  T.check('A: fast but busy (12 ms of its own work a frame): no surplus, no full shadows asked', a.sur === 0 && !a.pending && !a.full, JSON.stringify(a));
  a = await feed(page, 16.7, 4, 29);
  T.check('A: 29 windows with a surplus: not yet', a.sur === 29 && !a.pending, JSON.stringify(a));
  a = await feed(page, 16.7, 4, 1);
  T.check('A: the 30th: the full shadows asked for, not yet on', a.pending === 'full' && a.lite && !a.full, JSON.stringify(a));
  a = await brk(page);
  T.check('A: at the break the full shadows', a.full && !a.lite && a.shadowsOn && !a.pending, JSON.stringify(a));
  a = await feed(page, 19.5, 4, 2);
  T.check('A: the first window after the step is not judged, one short one is forgiven', a.full && !a.pending, JSON.stringify(a));
  a = await feed(page, 16.7, 4, 1); a = await feed(page, 19.5, 4, 1);
  T.check('A: a short window after a good one: still the full ones', a.full && !a.pending, JSON.stringify(a));
  a = await feed(page, 19.5, 4, 1);
  T.check('A: two short windows in a row: the cheaper ones asked back', a.pending === 'back' && a.full && a.fullLock, JSON.stringify(a));
  a = await brk(page);
  T.check('A: at the break the cheaper shadows again', !a.full && a.lite && a.shadowsOn, JSON.stringify(a));
  a = await feed(page, 16.7, 4, 45);
  T.check('A: not tried again this visit', !a.full && !a.pending && a.fullLock, JSON.stringify(a));
  T.check('A: nothing else stepped down meanwhile', a.dyn === 1 && a.fx === 0 && a.tier === tier0, JSON.stringify(a));

  // the world a tier lower
  let floor = 0, drop = -1, kMin = 1;
  for (let i = 0; i < 40 && drop < 0; i++) {
    const b = await A(page), atFloor = b.fx >= 2 && b.dyn <= kMin + 1e-6 && i > 2;
    a = await feed(page, 30, 20, 1);
    if (a.dyn < kMin) kMin = a.dyn; else if (a.fx >= 2 && a.dyn === b.dyn && !atFloor) { floor = 0; kMin = a.dyn; }
    if (b.fx >= 2 && b.dyn === a.dyn) floor++;
    if (a.tier < tier0) drop = floor;
  }
  if (tier0 > 0) {
    T.check('A: the resolution at its floor (x0.6, in a crowd x0.8), every effect down', a.fx === 2 && (Math.abs(a.dyn - 0.6) < 1e-6 || Math.abs(a.dyn - 0.8) < 1e-6), JSON.stringify(a));
    T.check('A: 15 windows at the floor: Samodejno a tier lower', a.tier === tier0 - 1 && drop === 15, 'windows at the floor ' + drop + ' ' + JSON.stringify(a));
    T.check('A: the world on the screen stays as built', a.worldTier === tier0, JSON.stringify(a));
    a = await feed(page, 30, 20, 40);
    T.check('A: one tier a world: no further before the next build', a.tier === tier0 - 1 && a.worldTier === tier0, JSON.stringify(a));
    await page.evaluate(() => { const g = window.__game; g.pause(); g.onAction('restart'); });
    await page.waitForFunction((t) => { const g = window.__game; return g.adapt.worldTier === t && g.race && g.phase !== 'done' && g.screen === 'none'; }, tier0 - 1, { timeout: 180000 });
    const t0 = await page.evaluate(() => window.__game.race.time);
    await page.waitForFunction((t0) => window.__game.race.time > t0 + 0.5, t0, { timeout: 120000 });
    a = await A(page);
    T.check('A: Znova builds the world at the lower tier and the race runs', a.worldTier === tier0 - 1 && a.low === 0, JSON.stringify(a));
    T.check('A: the race is on Jezero', await page.evaluate(() => window.__game.race.track.def.id) === 'jezero');
  } else T.check('A: Samodejno already at Nizka on this machine: nothing to lower', a.tier === 0 && a.worldTier === 0, JSON.stringify(a));
  T.check('A: no page errors', errors.length === 0, errors.join(' | '));
  await page.context().close();
}

// B. a phone, Toskana, podrobnosti Visoka
{
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { track: 'toskana', detail: 'high' }, { width: 390, height: 844 }, PHONE);
  await page.evaluate(() => window.__game.adaptFeed(16.7, 12, 1));
  await startTrack(page, 'toskana');
  let a = await full(page);
  T.check('B: the full shadows after 30 windows with a surplus and a break', a.full && !a.lite, JSON.stringify(a));
  a = await feed(page, 25, 4, 1);
  T.check('B: the first window after the step is not judged', a.full && !a.pending, JSON.stringify(a));
  a = await feed(page, 25, 4, 1);
  T.check('B: one window under 50 frames a second: the cheaper ones asked back', a.pending === 'back' && a.fullLock, JSON.stringify(a));
  a = await brk(page);
  T.check('B: at the break the cheaper shadows', !a.full && a.lite && a.shadowsOn, JSON.stringify(a));
  a = await feed(page, 30, 20, 40);
  T.check('B: podrobnosti Visoka is the player\'s own: never lowered', a.tier === 2 && a.worldTier === 2 && a.low === 0, JSON.stringify(a));
  T.check('B: no page errors', errors.length === 0, errors.join(' | '));
  await page.context().close();
}
{
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { track: 'toskana' }, { width: 390, height: 844 }, PHONE);
  await page.evaluate(() => window.__game.adaptFeed(16.7, 12, 1));
  await startTrack(page, 'toskana');
  await page.evaluate(() => document.querySelector('[data-set="shadows"] button[data-v="1"]').click());   // (Nastavitve · Sence: Vklop, the player's own tap)
  const a = await full(page);
  T.check('B: the player\'s own Sence: the full ones never by themselves', !a.full && !a.pending && a.lite && a.shadowsOn, JSON.stringify(a));
  T.check('B: no page errors (the player\'s Sence)', errors.length === 0, errors.join(' | '));
  await page.context().close();
}

// C. a computer
{
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { track: 'jezero' }, { width: 640, height: 360 }, { adaptive: true });
  await page.evaluate(() => window.__game.adaptFeed(16.7, 12, 1));
  await startTrack(page, 'jezero');
  let a = await full(page);
  const tier0 = a.tier;
  T.check('C: a computer: its full shadows from the start, none of the phone\'s rule', a.shadowsOn && !a.lite && !a.full && !a.pending, JSON.stringify(a));
  a = await feed(page, 30, 20, 12);
  T.check('C: slow windows at the floor counted', a.fx === 2 && a.low > 0 && a.low < 15 && a.tier === tier0, JSON.stringify(a));
  a = await feed(page, 16.7, 4, 400);
  T.check('C: everything whole again: the count starts again, the tier as it was', a.dyn === 1 && a.fx === 0 && a.low === 0 && a.tier === tier0 && a.worldTier === tier0, JSON.stringify(a));
  T.check('C: no page errors', errors.length === 0, errors.join(' | '));
  await page.context().close();
}

await browser.close();
await srv.close();
T.done();
