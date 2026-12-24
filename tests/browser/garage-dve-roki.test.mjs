// @run 240 s
// @run with ^js/garage3d\.js$|^garaza\.html$
// Dvigalo, dve roki (B677, 24. 12. 2026; pregled B709): a part off the regal is carried by both arms and roka 1 never goes through the
// lift's post on its way (it went 0.03–0.16 m through it on KAZE and MEDVED: the way across was a straight line).
// 1. On each car and part below: the show runs through, roka 1 holds the part for a while (FIT.duo.lock), its axis (mast, forearm,
//    tool) stays outside the post's box on every frame of the show (Garage3D._dbg.duoPost() >= 0.04: its tube's radius), it moves no
//    more than 0.5 m a frame, and at the end no arm holds a thing and both are home.
//   node tests/browser/garage-dve-roki.test.mjs
import { serve, launch, checker } from './lib.mjs';

const T = checker('the garage: a part off the regal by two arms, clear of the lift\'s post');
const srv = await serve();
const browser = await launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.addInitScript(() => { try { if (!localStorage.getItem('apex-garage')) localStorage.setItem('apex-garage', JSON.stringify({ guide: 1 })); } catch (_) { } });
  await page.goto(srv.base + '/garaza.html');
  await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 180000 });
  await page.evaluate((off) => { __garage.longFit = true; __garage.hold = true; __garage.S.money = 9e6; if (off) Garage3D._dbg.DUO.guard = false; }, !!process.env.DUO_BREZ);
  for (const [car, part] of [['kaze', 'FUEL CAP'], ['kaze', 'SPORT PADS'], ['medved', 'DAMPERS']]) {
    const r = await page.evaluate(async ([car, part]) => {
      const G = Garage3D, D = G._dbg, M = Core.MODELS.find(m => m.id === car); if (!M) return { err: 'no car ' + car };
      G.show(Object.assign({}, G.cur.spec, { M })); for (let i = 0; i < 8; i++) __garage.advance(0.5);
      const b = G.box('rgl:' + part); if (!b) return { err: 'no box' }; __garage.onTap(b.x + b.w / 2, b.y + b.h / 2);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const buy = document.querySelector('#g-menu [data-mact="buy"]'); if (!buy) return { err: 'no buy' }; buy.click();
      D.FIT.duo = null; let min = 9, at = 0, jump = 0, t = 0, duo = null; const A = D.RB[0];
      for (; t < 60; t += 1 / 30) { const x = A.s.x, z = A.s.z; G.frame(1 / 30, true); await new Promise(r => setTimeout(r, 0)); duo = D.FIT.duo || duo;
        if (duo && !duo.off) { const d = D.duoPost(); if (d < min) { min = d; at = t; } jump = Math.max(jump, Math.hypot(A.s.x - x, A.s.z - z)); }
        if (!G.busy) break; }
      return { t: +t.toFixed(2), duo: !!duo, lock: duo && duo.lock, blk: duo && duo.blk || 0, min: +min.toFixed(3), at: +at.toFixed(2), jump: +jump.toFixed(2), held: D.RB.map(a => !!a.held), rest: D.RB.map(a => !!a.rest), busy: G.busy };
    }, [car, part]);
    const tag = car + ', ' + part + ': ';
    T.check(tag + 'the show runs through with both arms', !r.err && r.duo && !r.busy && r.lock > 5, JSON.stringify(r));
    T.check(tag + 'roka 1 stays outside the lift\'s post on every frame', r.min >= 0.04, JSON.stringify(r));
    T.check(tag + 'roka 1 moves no more than 0.5 m a frame', r.jump <= 0.5, JSON.stringify(r));
    T.check(tag + 'nothing left in a hand, both arms home', r.held && !r.held[0] && !r.held[1] && r.rest[0] && r.rest[1], JSON.stringify(r));
  }
  T.check('no page errors', errors.length === 0, errors.slice(0, 3).join('; '));
} finally { await browser.close(); await srv.close(); }
T.done();
