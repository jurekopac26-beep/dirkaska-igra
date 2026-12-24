// The wheel rule in the game (core.js wheelRule; game.js WHEEL_RULE: every vehicle since 1. 11. 2026, each with its own tyres, Car.kt: the
// KOLIBRI's rule, tests/browser/kolibri-hud.test.mjs; here on the player's SOKOL, offline, without its own tyres: the rule it had before,
// its screens the same): a hit at 79 % takes a wheel off (no words, no Namesti kolo) and the game is over (the user, 9. 11. 2026: »Ko ti
// enkrat odpade kolo, je igre konec«): no fire while the car still rolls (the user's, 19. 12. 2026: »Nikoli naj avto ne zagori, če se še
// vozi.«), the car stops, out: then the whole car on fire from the corner that lost the wheel: KONEC IGRE with a
// big PONOVI IGRO (no results first; the HUD and the controls off; under the title: a wheel came off). PONOVI IGRO: the question of Zadnji
// posnetki (Ne), the same race again, the car whole; no ZAMENJAJ KOLO (no button, no spare on the roof); a hard hit: two off, once stopped the
// whole car on fire from its middle, KONEC IGRE; Rezultati: the results, the player retired. One of the 11 older cars without parts that come off (KAZE
// RS, the truck): its own tyres and the wheel rule too (24. 12. 2026), the wheel seen off. On its side the left column (the place, the speed, the tyres) stays above the steering arrows.
// Upright (360 x 640) and on its side (640 x 360), in English too.
//   node tests/browser/wheels.test.mjs
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('wheels');
const srv = await serve();
const browser = await launch();
try {
  for (const [vw, en] of [[{ width: 640, height: 360 }, false], [{ width: 360, height: 640 }, true]]) {
    const tag = `${vw.width} x ${vw.height}${en ? ', English' : ''}`;
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', damage: 2, lang: en ? 'en' : 'sl', radio: 0 }, vw, { seed: 4242 });
    await page.evaluate(() => { const g = window.__game; g.S.car = Core.MODELS.findIndex(m => m.id === 'sokol'); });
    await startTrack(page, 'spa');
    await page.evaluate(() => Promise.all(['italic 800 32px ApexMenu', '700 9px ApexMenu'].map(f => document.fonts.load(f, 'AZaz09ČŠŽ'))));   // (the top left's face: the left column measured as a phone draws it)
    const a = await page.evaluate(async () => {
      const g = window.__game, P = g.race.player, W = P.wreck, wait = (ms) => new Promise(r => setTimeout(r, ms)), frames = async (n) => { for (let i = 0; i < n; i++) await new Promise(r => requestAnimationFrame(r)); };
      g.sim(9, true); P.dmg = 0; P.dz = [0, 0, 0, 0]; P.cd = [0, 0, 0, 0];
      const own = !!P.kt && !!(W.rule && W.rule.kt); P.kt = null; W.rule.kt = false;   // (its own tyres and the KOLIBRI's rule with them; taken off: the rule without them)
      const rule = !!W.rule, others = g.race.cars.filter(c => !c.isPlayer).every(c => !(c.wreck && c.wreck.rule));
      const fire0 = Render.burning(P);   // (79 %, no wheel off yet: no fire)
      P.dmg = 0.79; Core.applyDamage(P, 0.03, P.m.len * 0.5, 0); const n1 = W.nL, wk = [0, 1, 2, 3].find(j => W.wl & (1 << j));
      P.dmg = Math.min(P.dmg, 0.6); P.dz = P.dz.map(d => Math.min(d, 0.6));   // (the wheel off: a knock on the autopilot's way meanwhile takes no more)
      g.resume(); await frames(4); g.pause();
      const msg = document.getElementById('h-msg').classList.contains('show') ? document.getElementById('h-msg').textContent : '', fix = !document.getElementById('btn-rescue').classList.contains('off'), fire = Render.burning(P);
      const F0 = Render.viewOf(P).fire, roll = { fire: !!F0, v: P.speed };   // (the wheel off, the car still rolling: no fire)
      g.sim(5, true); await frames(6);   // (KONEC IGRE came up in the step: no resume, that would close it)
      const F1 = Render.viewOf(P).fire, whole = { lvl: F1 && F1.lvl, k: F1 && F1.hk, wk, n: W.nL, burn: Render.burning(P) };   // (stopped, out: on fire)
      const sc = document.getElementById('s-over'), b = document.getElementById('over-again').getBoundingClientRect(), p = sc.querySelector('.panel').getBoundingClientRect();
      const over = { screen: g.screen, shown: sc.classList.contains('show'), n: W.nL, out: g.race.isOut(P), v: P.speed, phase: g.phase, title: sc.querySelector('h2').textContent, btn: document.getElementById('over-again').textContent, sub: document.getElementById('over-sub').textContent,
        bh: Math.round(b.height), bw: Math.round(b.width), pw: Math.round(p.width), oneLine: document.getElementById('over-again').scrollWidth <= document.getElementById('over-again').clientWidth + 1, inView: p.top >= 0 && p.left >= 0 && p.bottom <= innerHeight + 0.5 && p.right <= innerWidth + 0.5, hud: document.getElementById('hud').classList.contains('off'), touch: document.getElementById('touch').classList.contains('off'),
        res: document.getElementById('s-results').classList.contains('show') };
      document.getElementById('over-again').click();
      const ask = document.querySelector('#nk-vpr h3'), askTxt = ask && ask.textContent, no = document.querySelector('#nk-vpr [data-v="ne"]'); if (no) no.click();   // (Orodje za napake · Zadnji posnetki: a game left before its finish asks first whether to keep it: Ne)
      for (let k = 0; k < 50 && !(g.race && g.race.player !== P); k++) await wait(100);
      const P2 = g.race.player, again = { fresh: P2 !== P, rule: !!(P2.wreck && P2.wreck.rule), nL: P2.wreck.nL, dmg: P2.dmg, gone: !sc.classList.contains('show'), phase: g.phase, track: g.race.track.def.id, ask: askTxt };
      const own2 = !!P2.kt && !!(P2.wreck.rule && P2.wreck.rule.kt); P2.kt = null; P2.wreck.rule.kt = false;   // (the new race's car the same)
      // no ZAMENJAJ KOLO (the user's, 9. 11. 2026): no button on the page, no spare drawn on the roof; on its side the left column (the
      // place, the speed, the tyres) above the steering arrows
      g.pause(); g.sim(9, true); g.resume(); await frames(4);
      const arrowsTop = ['c-left', 'c-right'].map(id => document.getElementById(id)).filter(e => e && e.getClientRects().length).map(e => e.getBoundingClientRect().top);   // (the steering arrows' tops, while it runs)
      g.pause(); const kr = document.getElementById('h-rank').getBoundingClientRect();
      const none = { btn: !document.getElementById('wheel-swap') && !document.getElementById('ws-btn'), roof: !Render.viewOf(P2).spareM, chg: typeof g.race.changeWheel === 'undefined',
        col: innerWidth < innerHeight || (arrowsTop.length > 0 && kr.bottom <= Math.min(...arrowsTop)), colB: Math.round(kr.bottom), arrows: arrowsTop.map(Math.round) };
      // once more to KONEC IGRE, by a hard hit, then Rezultati: the results, the player out (Odstop)
      g.sim(9, true); P2.dmg = 0.85; Core.applyDamage(P2, 0.2, P2.m.len * 0.5, 0); await frames(2); const big = { roll: !!Render.viewOf(P2).fire || Render.burning(P2) };
      g.sim(4, true); await frames(4); const F2 = Render.viewOf(P2).fire; Object.assign(big, { lvl: F2 && F2.lvl, k: F2 && F2.hk, n: P2.wreck.nL, shown: sc.classList.contains('show'), sub: document.getElementById('over-sub').textContent });
      document.getElementById('over-res').click(); await frames(3);
      const res = { shown: document.getElementById('s-results').classList.contains('show'), gone: !sc.classList.contains('show') };
      return { own, own2, rule, others, n1, msg, fix, fire, fire0, roll, whole, over, again, none, big, res };
    });
    console.log(tag, JSON.stringify(a));
    const O = a.over;
    T.check(`${tag}: the rule on the player's SOKOL only (not the AI)`, a.rule && a.others);
    T.check(`${tag}: the player's SOKOL with its own tyres and the KOLIBRI's wheel rule with them (Car.kt, rule.kt; every vehicle since 1. 11. 2026), in the new race too; the checks below without them (the rule SOKOL had before)`, a.own && a.own2, JSON.stringify({ own: a.own, own2: a.own2 }));
    T.check(`${tag}: a hit at 79 %: a wheel off, no words (KOLO JE ODPADLO no more), no Namesti kolo; no fire while the car still rolls (none before either), the whole car on fire once it has stopped, from the corner that lost the wheel`, a.n1 === 1 && !/KOLO JE ODPADLO|WHEEL OFF/.test(a.msg) && !a.fix && !a.fire && !a.fire0 && !a.roll.fire && a.whole.burn && a.whole.lvl === 2 && a.whole.k === a.whole.wk && a.whole.n === 1, `${a.n1} off, "${a.msg}", fix ${a.fix}, fire ${a.fire0} -> ${a.fire}, ${JSON.stringify(a.roll)}, ${JSON.stringify(a.whole)}`);
    T.check(`${tag}: one wheel off: the car stopped, out: KONEC IGRE (no results first), the HUD and the controls off; under the title "${en ? 'A wheel came off: the car can go no further.' : 'Odpadlo je kolo: avto ne more naprej.'}"`, O.shown && O.screen === 'over' && O.n === 1 && O.out && O.v < 0.6 && O.phase === 'done' && !O.res && O.hud && O.touch && O.sub === (en ? 'A wheel came off: the car can go no further.' : 'Odpadlo je kolo: avto ne more naprej.'), JSON.stringify(O));
    T.check(`${tag}: ${en ? 'GAME OVER, PLAY AGAIN' : 'KONEC IGRE, PONOVI IGRO'}: big (>= 64 px high, most of the panel's width, one line), the panel all on screen`,
      O.title === (en ? 'GAME OVER' : 'KONEC IGRE') && O.btn === (en ? 'PLAY AGAIN' : 'PONOVI IGRO') && O.bh >= 64 && O.bw >= 0.8 * O.pw && O.inView && O.oneLine, `"${O.title}", "${O.btn}" ${O.bw} x ${O.bh}`);
    T.check(`${tag}: PONOVI IGRO: first the question whether to keep the game (Orodje za napake, Ne), then the same race again, the car whole, under the rule`, a.again.ask === 'Želiš shraniti to igro za kasnejšo analizo?' && a.again.fresh && a.again.gone && a.again.rule && a.again.nL === 0 && a.again.dmg === 0 && a.again.track === 'spa' && a.again.phase !== 'done', JSON.stringify(a.again));
    T.check(`${tag}: no ZAMENJAJ KOLO: no button on the page, no spare drawn on the roof, no Race.changeWheel${vw.width > vw.height ? '; the left column (the place, the speed, the tyres) above the steering arrows' : ''}`, a.none.btn && a.none.roof && a.none.chg && a.none.col, JSON.stringify(a.none));
    T.check(`${tag}: a hard hit at 85 %: two off at once, no fire while it rolls, the whole car on fire once stopped (from its middle), KONEC IGRE; Rezultati: the results`, a.big.n >= 2 && !a.big.roll && a.big.lvl === 2 && a.big.k === -1 && a.big.shown && a.res.shown && a.res.gone, JSON.stringify(a.big) + ' ' + JSON.stringify(a.res));
    T.check(`${tag}: no errors`, errors.length === 0, errors.slice(0, 3).join(' | '));
    await ctx.close();
  }
  // one of the 11 older cars without parts that come off (the user's, 24. 12. 2026: »Da, tudi ti izgubijo kolo«): its own tyres and the
  // wheel rule; the wheel seen off (a front one: its mesh hidden; a rear one, drawn in the body: its triangles a point), its piece on the
  // road, the bare hub, the body down on that corner; KONEC IGRE. The truck in Trki · Realistično too (xBody: the dense body, its triangles
  // moved, 24. 12. 2026): the wheel's own go, not a piece of the roof, and stay gone after the next knock
  for (const [id, hx, xb] of [['kaze', 1, 0], ['truck', -1, 0], ['truck', -1, 1]]) {
    const nm = id + (xb ? ', Realistično' : '');
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', damage: 2, radio: 0, ...(xb ? { xBody: 1, xGlass: 1, xPaint: 1, xParts: 1, carDet: 'normal' } : {}) }, undefined, { seed: 77 });
    await page.evaluate((id) => { window.__game.S.car = Core.MODELS.findIndex(m => m.id === id); }, id);
    await startTrack(page, 'spa');
    const r = await page.evaluate(async (hx) => {
      const g = window.__game, P = g.race.player, W = P.wreck, frames = async (n) => { for (let i = 0; i < n; i++) await new Promise(q => requestAnimationFrame(q)); };
      const out = { id: P.m.id, rule: !!(W && W.rule), kt: !!P.kt }; if (!out.rule) return out;
      g.sim(9, true); P.dmg = 0; P.dz = [0, 0, 0, 0]; P.cd = [0, 0, 0, 0];
      for (let i = 0; i < 2; i++) Render.frame(0.016, 1, P, 'chase', {});
      const v = Render.viewOf(P), span = (e) => { const pa = v.body.geometry.attributes.position.array; let lo = 1e9, hi = -1e9; for (let i = e.a; i < e.b; i++) { lo = Math.min(lo, pa[i * 3 + 1]); hi = Math.max(hi, pa[i * 3 + 1]); } return hi - lo; };
      const wr = v.body.geometry.userData.wr || [], span0 = wr.map(span), pa0 = v.body.geometry.attributes.position.array;
      out.own = wr.every(e => { for (let i = e.a; i < e.b; i++) if (Math.hypot(pa0[i * 3] - e.x, pa0[i * 3 + 1] - e.y) > e.r + 0.05) return false; return e.b > e.a; });   // (those triangles the wheel's own, the dense body's too: not a piece of the roof, 24. 12. 2026)
      P.dmg = 0.79; Core.applyDamage(P, 0.03, hx * P.m.len * 0.5, -0.3 * P.m.wid); Core.applyDamage(P, 0.012, hx * P.m.len * 0.5, -0.3 * P.m.wid);   // (the tyre on fire, then the knock that takes its wheel)
      P.dmg = Math.min(P.dmg, 0.6); P.dz = P.dz.map(d => Math.min(d, 0.6));
      g.resume(); await frames(5); g.pause();
      const k = [0, 1, 2, 3].find(j => W.wl >> j & 1), sd = k % 2 ? 1 : -1, piece = g.race.debris.find(d => /^wheel/.test(d.part));
      Object.assign(out, { k, n: W.nL, off: v.wheelOff.slice(), hub: !!(v.hubs[k] && v.hubs[k].visible), sag: !!v.sagQ, piece: !!(piece && piece.mesh && piece.mesh !== true),
        gone: k < 2 || v.wr.length ? !(k < 2 ? v.wf : v.wr).find(w => Math.sign(w.position.z) === sd).visible : span(wr.find(e => Math.sign(e.z) === sd)) < 1e-6,
        rest: k < 2 || v.wr.length ? (k < 2 ? v.wf : v.wr).find(w => Math.sign(w.position.z) === -sd).visible : span(wr.find(e => Math.sign(e.z) === -sd)) > 0.3, span0 });
      g.sim(5, true); await frames(6); out.over = document.getElementById('s-over').classList.contains('show'); out.out = g.race.isOut(P);
      out.dense = v.body.geometry.userData.xd || 0; out.still = true;
      if (out.dense) { Core.applyDamage(P, 0.1, hx * P.m.len * 0.4, 0.35 * P.m.wid); for (let i = 0; i < 3; i++) Render.frame(0.016, 1, P, 'chase', {}); out.still = span(wr.find(e => Math.sign(e.z) === sd)) < 1e-6; }   // (the next knock beside it)
      return out;
    }, hx);
    T.check(`one of the 11 older cars (${nm}): its own tyres (Car.kt) and the wheel rule`, r.id === id && r.rule && r.kt, JSON.stringify(r));
    T.check(`${nm}: the wheel seen off (${hx > 0 ? 'a front one' : 'a rear one'}): hidden, the other of its axle on, its piece on the road, the bare hub, the body down on the corner; KONEC IGRE`,
      r.n === 1 && r.own && r.still && !!r.dense === !!xb && r.off[r.k] === 1 && (hx > 0 ? r.k < 2 : r.k >= 2) && r.gone && r.rest && r.piece && r.hub && r.sag && r.over && r.out && errors.length === 0, JSON.stringify(r) + ' ' + errors.slice(0, 2).join(' | '));
    await ctx.close();
  }
} finally {
  await browser.close(); srv.close();
}
T.done();
