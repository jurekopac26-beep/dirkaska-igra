// Šola vožnje · the school's own car is damaged as a race's, for this drive alone (P28): a knock into a parked car of the town dents it
// (Nastavitve »Poškodbe«: Vklop, the tests' own); out of the drive in its middle, »Ponovi« and the next drive: the car whole again, and a
// look kept of the same car from a race (tdgp-skoda) is not brought onto it. A wheel knocked off (the wheel rule) or Odstopi ends the drive
// with the school's own results, »Šola ni opravljena« and why, never a race's KONEC IGRE or results. Nothing is kept: tdgp-skoda,
// tdgp-prosto and tdgp-career are the same to the letter after every drive; with the career on SCHOOL is not done by such a drive.
// The lot's vehicles knocked show the race's damage, whole again in a new drive. The driving by itself, the grade and the rule in numbers:
// tests/sola-trki.test.js.
//   node tests/browser/sola-skoda.test.mjs   (SHOTS=<folder>: pictures; GAME_ROOT=<an older copy>: what that one does, the checks then fail)
// @run 170 s
// @run with ^js/sola\.js$|^js/sola/(izid|do-cilja|vodenje|parkirani|telesa|mesto)\.js$|^css/sola\.css$
import { serve, launch, openGame, checker, NAV_MS } from './lib.mjs';

const T = checker('sola-skoda');
const SHOTS = process.env.SHOTS || '';
const srv = await serve();
const browser = await launch();
const KEYS = ['tdgp-skoda', 'tdgp-prosto', 'tdgp-career'];

try {
  const vp = { width: 1280, height: 800 }, shot = (n) => (SHOTS ? page.screenshot({ path: SHOTS + '/' + n + '.png' }) : null);
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quali: 0, quality: 'normal', shadows: 0, camera: 'chase', damage: 2 }, vp, { menu: true });
  const ready = () => page.waitForFunction(() => window.Menu && Menu.ready && document.getElementById('menu-host').shadowRoot.querySelector('#s-title'), null, { timeout: NAV_MS });
  await ready();
  const tools = () => page.evaluate(() => {
    const g = window.__game, frame = () => new Promise((r) => requestAnimationFrame(r));
    window.__sk = {
      frame,
      keys: (K) => K.map((k) => localStorage.getItem(k)),
      // the school's drive up to the lights out
      async start() { for (let i = 0; i < 60 && g.phase !== 'racing'; i++) { g.sim(0.5, false, 0, 0, 0); await frame(); } return g.phase; },
      car() { const P = g.race.player, W = P.wreck; const look = g.skodaOf(P, null, window.Render && Render.stanjeOf ? Render.stanjeOf(P) : null);   // (what a race would keep of its look: nothing of a whole car; the dents themselves are the drawing's, P.dents is emptied by it)
        return { dmg: +P.dmg.toFixed(3), dz: +Math.max(...P.dz).toFixed(3), look: !!look, off: W ? W.nL || 0 : 0, out: g.race.isOut(P), dirt: +(P.dirt || 0).toFixed(3), mode: P.dmgMode, rule: !!(W && W.rule) }; },
      // nose on into the end of the town's parked car at (520.57, 182.90), from half a metre, at v m/s
      knock(v) { const P = g.race.player, b = Sola.ctx.parts.mesto.bodies.find((q) => q.r == null && Math.hypot(q.x - 520.57, q.z - 182.90) < 0.02), dir = b.a + Math.PI, back = b.hx + P.m.len / 2 + 0.5;
        P.place(b.x - Math.cos(dir) * back, b.z - Math.sin(dir) * back, dir); P.vx = Math.cos(dir) * v; P.vz = Math.sin(dir) * v; P.w = 0; P.steer = 0; g.sim(0.5, false, 0, 0, 0); },
      end() { const box = document.getElementById('sola-izid'), q = (s) => { const e = box && box.querySelector(s); return e ? e.textContent.trim() : ''; };
        return { izid: !!box, h: q('h2'), why: q('.sola-ni'), phase: g.phase, screen: g.screen, cur: !!Sola.cur }; },
    };
  });
  await tools();
  const go = async () => { await page.evaluate(() => { window.__game.onAction('sola-go'); });
    await page.waitForFunction(() => { const g = window.__game; return g.race && g.race.track.def.id === 'sola' && g.race.sola !== false && ['intro', 'lights', 'racing'].includes(g.phase); }, null, { timeout: NAV_MS });
    return page.evaluate(() => window.__sk.start()); };
  const home = async () => { await page.evaluate(() => { document.getElementById('nk-vpr')?.remove(); window.__game.onAction('to-title'); });
    await page.waitForFunction(() => !Sola.cur && !Core.TRACKS.some((d) => d.id === 'sola'), null, { timeout: NAV_MS }); };
  const keys = () => page.evaluate((K) => window.__sk.keys(K), KEYS), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  // 1. a knock dents the car; out in the middle of the drive: nothing kept
  const k0 = await keys();
  const ph = await go(), c0 = await page.evaluate(() => window.__sk.car());
  T.check('the school\'s drive starts with a whole car, the damage on as Nastavitve say', ph === 'racing' && c0.dmg === 0 && c0.dz === 0 && !c0.look && c0.mode === 2, JSON.stringify([ph, c0]));
  const c1 = await page.evaluate(async () => { const s = window.__sk; s.knock(15); for (let i = 0; i < 6; i++) await s.frame(); return s.car(); });
  await page.waitForTimeout(400); await shot('trk');
  T.check('a knock at 15 m/s into a parked car: the school\'s car is dented and damaged', c1.dz > 0 && c1.look && c1.dmg > 0.02 && !c1.out, JSON.stringify(c1));
  // (a look of this very car as a race would keep it: the school must not bring it onto its car, nor change it)
  const seeded = await page.evaluate(() => { const g = window.__game, P = g.race.player, rec = g.skodaOf(P, null, window.Render && Render.stanjeOf ? Render.stanjeOf(P) : null);
    if (rec) localStorage.setItem('tdgp-skoda', JSON.stringify({ [P.m.id]: rec })); return !!rec; });
  const k1 = await keys();
  await home();
  const k2 = await keys();
  T.check('out in the middle of the drive: nothing kept (tdgp-skoda, tdgp-prosto, tdgp-career as they were)', same(k0.slice(1), k1.slice(1)) && same(k1, k2), JSON.stringify({ seeded, was: k0.map((v) => v && v.length), now: k2.map((v) => v && v.length) }));

  // 2. the next drive: whole; a wheel knocked off: the school's results, not passed, nothing kept
  await go();
  const c2 = await page.evaluate(() => window.__sk.car());
  T.check('the next drive: the car whole again, a kept look of the same car not on it', c2.dmg === 0 && c2.dz === 0 && !c2.look && c2.off === 0 && c2.dirt === 0, JSON.stringify({ seeded, c2 }));
  const w = await page.evaluate(async () => { const s = window.__sk, g = window.__game; let k = 0;
    while (k < 40 && !document.getElementById('sola-izid')) { s.knock(28); k++; for (let i = 0; i < 12 && s.car().off && !document.getElementById('sola-izid'); i++) { g.sim(0.5, false, 0, 0, 0); await s.frame(); } }
    for (let i = 0; i < 6; i++) await s.frame(); return { k, car: s.car(), end: s.end() }; });
  await page.waitForTimeout(400); await shot('ni-opravljena');
  T.check('a wheel knocked off: the drive over with the school\'s own results, »Šola ni opravljena« and why', w.end.izid && w.car.off > 0 && w.car.out && w.end.phase === 'done' && /ni opravljena|not passed/i.test(w.end.h) && /kol|wheel/i.test(w.end.why) && w.end.screen !== 'over' && w.end.screen !== 'results', JSON.stringify(w));
  const k3 = await keys();
  T.check('after it: nothing kept', same(k2, k3), JSON.stringify(k3.map((v) => v && v.length)));

  // 3. »Ponovi«: whole again; no wheel rule (»Odpadlo kolo: Dirka teče naprej«), the car wrecked: VOZILO UNIČENO, Odstopi: the same end
  await page.evaluate(() => { window.__game.S.wheelOver = 0; document.querySelector('#sola-izid [data-act="sola-go"]').click(); });
  await page.waitForFunction(() => { const g = window.__game; return !document.getElementById('sola-izid') && g.race && g.race.sola && ['intro', 'lights', 'racing'].includes(g.phase) && g.race.player.dmg === 0; }, null, { timeout: NAV_MS });
  await page.evaluate(() => window.__sk.start());
  const c3 = await page.evaluate(() => window.__sk.car());
  T.check('»Ponovi«: the car whole again', c3.dmg === 0 && c3.dz === 0 && !c3.look && c3.off === 0 && !c3.out && !c3.rule, JSON.stringify(c3));
  // (the lot's vehicles take the race's damage too: the bus on its own mesh, the cars nearest as whole vehicles of the race's, the others on theirs)
  const lot = await page.evaluate(async () => { const s = window.__sk, g = window.__game, P = g.race.player, PA = Sola.ctx.parts.parkirani, L = Sola.ctx.parts['svet-parkirisce'].layout(g.race.track), hl = P.m.len / 2; Sola.info();   // (the first call starts the count)
    const ram = async (x, z, a, len, v) => { const d = len / 2 + hl + 0.5 + v / 60 * 3; P.place(x - Math.cos(a) * d, z - Math.sin(a) * d, a); P.vx = Math.cos(a) * v; P.vz = Math.sin(a) * v; P.w = 0; P.steer = 0;
      g.sim(0.4, false, 0, 0, 0); for (let i = 0; i < 8; i++) { g.sim(0.5, false, 0, 0, Math.abs(P.speed) > 0.5 ? 1 : 0); await s.frame(); } };
    const t = L.trucks.find((q) => q.id === 'bus'); await ram(t.x, t.z, 0, t.len, 25);
    const c0 = L.cars[Math.floor(L.cars.length / 2)], row = L.cars.slice().sort((a, b) => Math.hypot(a.x - c0.x, a.z - c0.z) - Math.hypot(b.x - c0.x, b.z - c0.z)).slice(0, 5);
    for (const c of row) await ram(c.x, c.z, c.a, c.L || c.len || 4.4, 15);
    const mx = row.reduce((q, c) => q + c.x, 0) / 5, mz = row.reduce((q, c) => q + c.z, 0) / 5;
    P.place(mx - Math.cos(c0.a) * 11, mz - Math.sin(c0.a) * 11, c0.a); P.vx = P.vz = P.w = 0; for (let i = 0; i < 12; i++) { g.sim(0.25, false, 0, 0, 0); await s.frame(); }
    const K = PA.knocked(), bus = K.find((q) => q.id === 'bus');
    return { bus: bus && { look: bus.look, view: bus.view, dents: bus.car.dents.length }, cars: K.filter((q) => !q.big).map((q) => (q.view ? 'w' : q.look && (q.look.bent || !q.car.dents.some((d) => !d.top)) ? 'p' : '-') + q.car.dents.length).join(' '), cnt: PA.count(), info: Sola.info() }; });
  await page.waitForTimeout(300); await shot('parkirisce');
  T.check('the lot knocked: the bus dented on its own mesh (pressed in 3 to 55 cm), up to four cars nearest as whole vehicles of the race\'s, every other dented on its mesh; at most 300 draw calls and 900 thousand vertices',
    !!lot.bus && !lot.bus.view && !!lot.bus.look && lot.bus.look.bent > 40 && lot.bus.look.deep > 0.03 && lot.bus.look.deep < 0.55 && lot.cnt.hit >= 6 && lot.cnt.whole >= 1 && lot.cnt.whole <= 4 && !/-/.test(lot.cars) && /p[1-9]/.test(lot.cars) && lot.info.calls > 0 && lot.info.calls <= 300 && lot.info.verts <= 900000, JSON.stringify(lot));
  const o = await page.evaluate(async () => { const s = window.__sk, g = window.__game; let k = 0;
    while (k < 60 && g.race.player.dmg < 0.98) { s.knock(28); k++; }
    for (let i = 0; i < 20 && Math.abs(g.race.player.speed) > 0.5; i++) { g.sim(0.5, false, 0, 0, 1); await s.frame(); }
    for (let i = 0; i < 8; i++) await s.frame();
    const ban = document.getElementById('h-wreck').classList.contains('show'), txt = document.getElementById('h-wreck-t').textContent, btn = !document.getElementById('btn-retire').classList.contains('off');
    g.onAction('retire', document.getElementById('btn-retire')); g.onAction('retire', document.getElementById('btn-retire'));
    for (let i = 0; i < 6; i++) { g.sim(0.2, false, 0, 0, 0); await s.frame(); }
    return { k, ban, txt, btn, car: s.car(), end: s.end() }; });
  await page.waitForTimeout(300); await shot('odstop');
  T.check('the car wrecked: VOZILO UNIČENO and Odstopi; retired: the school\'s results, not passed, no race\'s results', o.ban && o.btn && o.end.izid && o.car.out && o.end.phase === 'done' && /ni opravljena|not passed/i.test(o.end.h) && !!o.end.why && o.end.screen !== 'over' && o.end.screen !== 'results', JSON.stringify(o));
  const k4 = await keys();
  T.check('after it: nothing kept', same(k2, k4), JSON.stringify(k4.map((v) => v && v.length)));
  await home();

  // 4. the career on, SCHOOL from its map: a drive ended by a wheel off does not do SCHOOL, the career as it was
  await page.evaluate(() => { localStorage.setItem('tdgp-career', JSON.stringify({ v: 2, on: true, money: 4200, cars: window.__game.carOrder, upg: {}, earned: 0, races: 0, wins: 0, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} } })); });
  await page.reload(); await ready();
  await tools();
  await page.click('[data-act="career"] >> visible=true', { timeout: NAV_MS });
  await page.waitForFunction(() => window.MenuAtlas && MenuAtlas.isOpen(), null, { timeout: NAV_MS });
  await page.evaluate(() => MenuAtlas.root().querySelector('[data-cap="school"]').click()); await page.waitForTimeout(500);
  await page.evaluate(() => document.getElementById('menu-host').shadowRoot.querySelector('.sheet.krog [data-act="kkgo:sola"]').click());
  await page.waitForFunction(() => { const g = window.__game; return g.race && g.race.track.def.id === 'sola' && ['intro', 'lights', 'racing'].includes(g.phase); }, null, { timeout: NAV_MS });
  const kar = (s) => { try { const c = JSON.parse(s); return JSON.stringify([c.pot, c.money, c.skoda || null, c.cond || null]); } catch (_) { return String(s); } };
  const q0 = await keys();
  const l0 = await page.evaluate(() => Sola.ctx.parts.parkirani.count());
  T.check('a new drive: every vehicle of the lot whole again', l0.hit === 0 && l0.whole === 0 && l0.plain === 0, JSON.stringify(l0));
  const z = await page.evaluate(async () => { const s = window.__sk, g = window.__game; for (let i = 0; i < 60 && g.phase !== 'racing'; i++) { g.sim(0.5, false, 0, 0, 0); await s.frame(); }
    let k = 0; while (k < 40 && !document.getElementById('sola-izid')) { s.knock(28); k++; for (let i = 0; i < 12 && g.race.player.wreck && g.race.player.wreck.nL && !document.getElementById('sola-izid'); i++) { g.sim(0.5, false, 0, 0, 0); await s.frame(); } }
    return { k, izid: !!document.getElementById('sola-izid'), h: (document.querySelector('#sola-izid h2') || {}).textContent, out: g.race.isOut(g.race.player) }; });
  const q1 = await keys();
  T.check('the career on: the drive ended by a wheel off, SCHOOL not done, the career\'s way, coins and cars as they were', z.izid && z.out && /ni opravljena|not passed/i.test(z.h || '') && kar(q0[2]) === kar(q1[2]) && same(q0.slice(0, 2), q1.slice(0, 2)), JSON.stringify({ z, was: kar(q0[2]), now: kar(q1[2]) }));
  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
  await page.close();
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
