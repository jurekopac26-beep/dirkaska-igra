// The career map read on a portrait phone (23. 12.): letters of 11 px or more, no capsule over another or under the head, every one on
// the screen and tapped where it is seen; NEXT on the first open goal (SCHOOL, then CIRCUIT, then OPEN ROADS); and on a phone held flat a
// cup's window with its car arrows off the tabs
// Run: node tests/browser/atlas-pokoncno.test.mjs   (POSNETKI=<folder>: pictures too)
// @run 100 s
// @run with ^js\/kariera(-atlas-[a-z]+)?\.js$|^js\/menu\.js$|^css\/menu\.css$
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('atlas-pokoncno');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quali: 0, quality: 'normal' }, { width: 390, height: 844 }, { menu: true, touch: true });
  const ready = () => page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: 60000 });
  const start = async (sola) => {
    await page.evaluate((sola) => localStorage.setItem('tdgp-career', JSON.stringify({ v: 2, on: true, money: 4200, cars: ['pico', 'kaze'], upg: {}, earned: 0, races: 0, wins: 0, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {}, sola } })), sola);
    await page.reload(); await ready();
  };
  const map = async () => {
    await page.click('[data-act="career"] >> visible=true');
    await page.waitForFunction(() => window.MenuAtlas && MenuAtlas.isOpen() && MenuAtlas.root().querySelector('.atl-cap'), null, { timeout: 30000 }); await page.waitForTimeout(700);
  };
  const next = () => page.evaluate(() => [...MenuAtlas.root().querySelectorAll('.atl-cap.nx')].map(e => e.dataset.cap).join());
  const read = () => page.evaluate(() => {
    const el = MenuAtlas.root(), box = (es) => { const b = es.map(e => e.getBoundingClientRect()); return { l: Math.min(...b.map(r => r.left)), t: Math.min(...b.map(r => r.top)), r: Math.max(...b.map(r => r.right)), b: Math.max(...b.map(r => r.bottom)) }; };
    const caps = [...el.querySelectorAll('.atl-cap')].filter(e => e.style.opacity !== '0').map(e => Object.assign({ id: e.dataset.cap, px: Math.min(...[...e.querySelectorAll('b, small, .atl-nx')].map(x => parseFloat(getComputedStyle(x).fontSize))) }, box([e, ...e.querySelectorAll('em, .atl-nx')]),
      { tap: ['span', 'em'].every(q => { const r = e.querySelector(q).getBoundingClientRect(), h = e.getRootNode().elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); return !!h && e.contains(h); }) }));
    const head = [...el.querySelectorAll('.atl-back, .atl-title b, .atl-title small, .atl-z, .atl-coins')].map(e => Object.assign({ id: e.className || e.tagName }, box([e])));
    const over = (a, b) => a.l < b.r - .5 && b.l < a.r - .5 && a.t < b.b - .5 && b.t < a.b - .5, bad = [];
    caps.forEach((a, i) => { caps.slice(i + 1).concat(head).forEach(b => { if (over(a, b)) bad.push(a.id + '/' + b.id); }); });
    head.forEach((a, i) => head.slice(i + 1).forEach(b => { if (over(a, b)) bad.push(a.id + '/' + b.id); }));
    const W = innerWidth, headPx = Math.min(...[...el.querySelectorAll('.atl-title b, .atl-title small, .atl-z, .atl-z small, .atl-coins')].map(x => parseFloat(getComputedStyle(x).fontSize)));
    return { n: caps.length, px: Math.min(headPx, ...caps.map(c => c.px)), bad, out: caps.concat(head).filter(c => c.l < 0 || c.r > W).map(c => c.id), tap: caps.filter(c => !c.tap).map(c => c.id), h: Math.min(...caps.map(c => c.b - c.t)) };
  });

  await start([]); await map();
  T.check('NEXT before SCHOOL: SCHOOL, not the locked OPEN ROADS', await next() === 'school', await next());
  for (const [w, h] of [[390, 844], [360, 740], [320, 568]]) {
    // (the capsules are laid out in the map's next frame: on a slow machine it came after the 500 ms, and the old size's places were read)
    const n = await page.evaluate(() => MenuAtlas._R().frames), v = page.viewportSize(); await page.setViewportSize({ width: w, height: h });
    if (v.width !== w || v.height !== h) await page.waitForFunction((n) => { const r = MenuAtlas._R(); return r.frames > n && !r.moving; }, n, { timeout: 30000 });
    await page.waitForTimeout(500);
    const r = await read(), s = w + ' × ' + h + ': ';
    T.check(s + 'letters of 11 px or more', r.n >= 8 && r.px >= 11, JSON.stringify(r));
    T.check(s + 'nothing over anything else, all on the screen', !r.bad.length && !r.out.length, JSON.stringify(r));
    T.check(s + 'every capsule tapped where it is seen', !r.tap.length && r.h >= 28, JSON.stringify(r));
    if (process.env.POSNETKI) await page.screenshot({ path: process.env.POSNETKI + '/atlas-' + w + '.png' });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await start([100, 100, 100]); await map();
  T.check('NEXT after SCHOOL stage 1: CIRCUIT', await next() === 'circuit', await next());
  await start(Array(6).fill(100)); await map();
  T.check('NEXT after SCHOOL stage 2: OPEN ROADS', await next() === 'openroads', await next());

  await page.setViewportSize({ width: 844, height: 390 }); await page.reload(); await ready();
  await page.click('[data-act="career"] >> visible=true'); await page.waitForFunction(() => window.MenuAtlas && MenuAtlas.isOpen() && MenuAtlas.root().querySelector('[data-cap="circuit"]'), null, { timeout: 30000 });
  await page.evaluate(() => MenuAtlas.root().querySelector('[data-cap="circuit"]').click());   // (CAREER opens the map: CIRCUIT there)
  await page.waitForTimeout(600);
  await page.evaluate(() => { const rt = document.getElementById('menu-host').shadowRoot, b = document.createElement('button'); b.dataset.act = 'kkev:k-asia'; rt.getElementById('mn').appendChild(b); b.click(); b.remove(); });
  await page.waitForTimeout(600);
  const ev = await page.evaluate(() => { const rt = document.getElementById('menu-host').shadowRoot, R = (e) => { const r = e.getBoundingClientRect(); return { a: e.dataset.act, l: r.left, t: r.top, r: r.right, b: r.bottom }; };
    const tabs = [...rt.querySelectorAll('[data-act^="kktab:"]')].map(e => Object.assign(R(e), { free: [.15, .3, .5, .7, .85].every(f => { const r = e.getBoundingClientRect(), h = rt.elementFromPoint(r.left + r.width * f, (r.top + r.bottom) / 2); return !!h && e.contains(h); }) })), ar = [...rt.querySelectorAll('[data-act^="kkav:"]')].map(R);
    return { tabs, ar, over: ar.filter(a => tabs.some(t => a.l < t.r && t.l < a.r && a.t < t.b && t.t < a.b)).map(a => a.a) }; });
  T.check('held flat, a cup\'s window: the car arrows off the tabs, every tab tapped along its length', ev.tabs.length >= 2 && ev.ar.length === 2 && !ev.over.length && ev.tabs.every(t => t.free), JSON.stringify(ev));
  if (process.env.POSNETKI) await page.screenshot({ path: process.env.POSNETKI + '/dogodek-844.png' });
  T.check('no errors', !errors.length, errors.join(' | ').slice(0, 400));
} finally { await browser.close(); srv.close(); }
T.done();
