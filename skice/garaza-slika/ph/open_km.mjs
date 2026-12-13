// Nadomestni pomočnik za izris makete (izvirnik ni bil v predaji 13. 12. 2026): odpre kopijo garaže v Chromiumu brez glave,
// počaka, da je prizor zgrajen, ustavi zanko igre (čas teče samo še ročno) in vstavi ph/scout.js (window.__scout).
//   openPh({ dsf, url, w, h, args, clock, roboto }) -> { br, pg }      twoFrames(pg)      W = delovna mapa (brez končne poševnice)
// PH_CLOCK=<ms ali ISO, npr. 2026-12-13T16:28:00Z>: privzeta vrednost za clock (rend28.mjs kliče openPh brez nje).
// clock: { date: ms od 1970 } pripne uro (new Date(), Date.now()) na izbrani trenutek, da je stenska ura v garaži ponovljiva.
// roboto: pisava igre (game_k*/fonts/roboto-*.woff2, Apache 2.0) se PO zagonu strani prijavi kot družina »Roboto«. Garaža je sama
//   ne naloži (css/fonts.css pozna samo »ApexMenu«), sistemske Roboto pa tukaj ni: brez tega so napisi predalov in »CAR WASH«
//   v nadomestni pisavi (Liberation Sans) in se ne ujemajo s potrjeno sliko. Napisi, narisani ob zagonu (znak SERVICE), ostanejo
//   v nadomestni pisavi, kot v potrjeni sliki; atlas predalov se ob dogodku »loadingdone« nariše znova (garage3d.js, drwTex).
//   roboto: ['italic', 'normal'] (privzeto) | ['italic'] | false
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch (e) { pw = require('/opt/node-tools/node_modules/playwright'); }

export const W = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];

const envClock = () => { const v = process.env.PH_CLOCK; if (!v) return null; const ms = isNaN(+v) ? Date.parse(v) : +v; if (isNaN(ms)) throw new Error('PH_CLOCK: ' + v); return { date: ms }; };
export async function openPh({ dsf = 2.8125, url, w = 384, h = 832, args = GL, clock = envClock(), scout = true, roboto = process.env.PH_ROBOTO === '0' ? false : (process.env.PH_ROBOTO || 'italic,normal').split(',') } = {}) {
  const br = await pw.chromium.launch({ args });
  const ctx = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf });
  const pg = await ctx.newPage();
  if (clock && clock.date != null) {
    await pg.addInitScript((ms) => {
      const D = Date;
      class FixedDate extends D { constructor(...a) { if (a.length) super(...a); else super(ms); } static now() { return ms; } }
      window.Date = FixedDate;
    }, clock.date);
  }
  await pg.goto(url);
  await pg.waitForFunction(() => typeof Garage3D !== 'undefined' && Garage3D.ready && !!window.__garage, null, { timeout: 240000 });
  await pg.evaluate(() => { window.__garage.hold = true; });
  if (roboto && roboto.length) {
    const r = await pg.evaluate(async (styles) => {
      let done = 0; const on = () => { done++; }; document.fonts.addEventListener('loadingdone', on);
      for (const st of styles) { const ff = new FontFace('Roboto', `url(fonts/roboto-${st}-latin.woff2)`, { style: st, weight: '400 900', stretch: '100%' }); document.fonts.add(ff); await ff.load(); }
      await document.fonts.ready; await new Promise((res) => setTimeout(res, 50));
      if (!done) document.fonts.dispatchEvent(new Event('loadingdone'));
      document.fonts.removeEventListener('loadingdone', on);
      const g = document.createElement('canvas').getContext('2d'); g.font = 'italic 800 112px Roboto, Arial, sans-serif';
      return { done, w: g.measureText('HEADLAMPS').width };
    }, roboto);
    if (process.env.PH_DEBUG) console.log('roboto', JSON.stringify(r));
  }
  const sc = path.join(W, 'ph/scout.js');
  if (scout && fs.existsSync(sc)) await pg.addScriptTag({ path: sc });
  return { br, pg, ctx };
}

export async function twoFrames(pg) {
  await pg.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}
