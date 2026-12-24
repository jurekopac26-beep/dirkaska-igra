// Trki M3: slike zdaj/potem. Isti prizori iz dveh map igre (GAME_ROOT: M1 = zdaj, ta veja = potem), vsak s številkami iz jedra.
//   GAME_ROOT=<mapa M1> node tools/trki/m3-slike.mjs <izhodna mapa> zdaj
//   node tools/trki/m3-slike.mjs <izhodna mapa> potem
// Prizori: vleka (zmečkan sprednji levi vogal, s starta 6 s z volanom pri miru), motor (preluknjan hladilnik, samodejni voznik), kolo (starejši
// model brez delov, udarec v nos pri 79 % škode). Razbitino počez (F3) meri tools/trki/m3-razbitina-dirke.js (v igri ob razbitini pride še varnostni avto, zato tam ni primerljive slike).
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, openGame, startTrack } from '../../tests/browser/lib.mjs';

const [OUT, TAG] = process.argv.slice(2); if (!OUT || !TAG) { console.log('usage: node tools/trki/m3-slike.mjs <mapa> <zdaj|potem>'); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });
const srv = await serve(), browser = await launch(), data = {};
const VW = { width: 640, height: 360 };
const open = async (set, car, track) => {
  const o = await openGame(browser, srv.base + '/index.html', Object.assign({ quality: 'high', shadows: 1, camera: 'chase', damage: 2, lang: 'sl', radio: 0, weather: 'dry' }, set), VW, { seed: 4242, context: { deviceScaleFactor: 2 } });
  if (car) await o.page.evaluate((id) => { window.__game.S.car = Core.MODELS.findIndex(m => m.id === id); }, car);
  await startTrack(o.page, track || 'jezero');
  return o;
};
const shot = async (page, name) => { await page.addStyleTag({ content: '#s-pause{display:none!important}' }); await page.evaluate(async () => { for (let i = 0; i < 4; i++) await new Promise(r => requestAnimationFrame(r)); }); await page.screenshot({ path: path.join(OUT, `${name}-${TAG}.png`) }); };
const done = async (o, name) => { if (o.errors.length) console.log(name, 'napake strani:', o.errors.slice(0, 3)); await o.ctx.close(); };
try {
  const over = `(() => { const sc = document.getElementById('s-over'); return sc && sc.classList.contains('show') ? sc.querySelector('h2').textContent + ' | ' + (document.getElementById('over-sub') || {}).textContent : ''; })()`;
  { // vleka: s starta, volan pri miru, pol plina (obe različici iz istega stanja)
    const o = await open({}, 'sokol');
    data.vleka = await o.page.evaluate(async () => {
      const g = window.__game, r = g.race, P = r.player; g.pause(); for (let n = 0; n < 300 && r.state !== 'racing'; n++) g.sim(0.1, false, 0, 0);
      P.cd = [0.8, 0, 0, 0];
      const h0 = P.h, x0 = P.x, z0 = P.z; const t = 6; g.sim(t, false, 0, 0.6); const v = P.speed; g.resume(); for (let i = 0; i < 3; i++) await new Promise(r => requestAnimationFrame(r)); g.pause();
      const dx = P.x - x0, dz = P.z - z0;
      return { cas: t, v: +v.toFixed(1), pot: +Math.hypot(dx, dz).toFixed(0), vstran: +(-dx * Math.sin(h0) + dz * Math.cos(h0)).toFixed(2), zasuk: +((P.h - h0) * 180 / Math.PI).toFixed(1), skoda: +P.dmg.toFixed(2) };
    });
    await shot(o.page, 'vleka'); await done(o, 'vleka');
  }
  { // motor: preluknjan hladilnik
    const o = await open({}, 'sokol');
    data.motor = await o.page.evaluate(async () => {
      const g = window.__game, P = g.race.player; g.sim(9, true); P.dz[0] = 0.8; P.cd[0] = P.cd[1] = 0.8;
      let hot = null, t = 0; for (; t < 40 && !hot; t += 0.5) { g.sim(0.5, true); if (P.eng && P.eng.hot) hot = t + 0.5; }
      for (let i = 0; i < 6; i++) await new Promise(r => requestAnimationFrame(r));
      return { pregret: hot, h: P.eng ? +P.eng.h.toFixed(2) : null, v: +P.speed.toFixed(1) };
    });
    await shot(o.page, 'motor-1');
    Object.assign(data.motor, await o.page.evaluate(async (over) => {
      const g = window.__game, P = g.race.player; let t = 0; for (; t < 60 && !(P.eng && P.eng.dead); t += 0.5) g.sim(0.5, true);
      const ugasnil = P.eng && P.eng.dead ? t : null; g.sim(6, true); for (let i = 0; i < 8; i++) await new Promise(r => requestAnimationFrame(r));
      return { ugasnil, konec: eval(over), v2: +P.speed.toFixed(1) };
    }, over));
    await shot(o.page, 'motor-2'); await done(o, 'motor');
  }
  { // kolo: starejši model brez delov (kot tests/browser/wheels.test.mjs: pravilo brez njegovih gum, udarec v nos pri 79 % škode)
    const o = await open({}, 'kaze');
    data.kolo = await o.page.evaluate(async () => {
      const g = window.__game, P = g.race.player, W = P.wreck, rule = !!(W && W.rule);
      g.sim(9, true); P.dmg = 0; P.dz = [0, 0, 0, 0]; P.cd = [0, 0, 0, 0]; P.kt = null; if (rule) W.rule.kt = false;
      P.dmg = 0.79; Core.applyDamage(P, 0.03, P.m.len * 0.5, 0);
      g.resume(); for (let i = 0; i < 6; i++) await new Promise(r => requestAnimationFrame(r)); g.pause();
      return { pravilo: rule, odpadlih: W ? W.nL | 0 : 0, v: +P.speed.toFixed(1) };
    });
    await shot(o.page, 'kolo-1');
    Object.assign(data.kolo, await o.page.evaluate(async (over) => { const g = window.__game; g.sim(5, true); for (let i = 0; i < 8; i++) await new Promise(r => requestAnimationFrame(r)); return { zaslon: eval(over), v5: +g.race.player.speed.toFixed(1) }; }, over));
    await shot(o.page, 'kolo-2'); await done(o, 'kolo');
  }
} finally { await browser.close(); srv.close && srv.close(); }
fs.writeFileSync(path.join(OUT, `podatki-${TAG}.json`), JSON.stringify(data, null, 1));
console.log(JSON.stringify(data));
