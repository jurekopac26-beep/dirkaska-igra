// ph/m33/fonts.mjs: preizkus, katero pisavo Chromium brez glave uporabi za nize pisav iz garaže (napisi predalov, CAR WASH, SERVICE).
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/node-tools/node_modules/playwright'); }
const here = path.dirname(fileURLToPath(import.meta.url));
const br = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await (await br.newContext({ viewport: { width: 900, height: 700 }, deviceScaleFactor: 1 })).newPage();
await pg.goto('file://' + path.resolve(here, '../../game_k28/garaza.html') + '?proga=Jezero');
await pg.waitForFunction(() => typeof Garage3D !== 'undefined' && Garage3D.ready, null, { timeout: 240000 });
const fonts = ['italic 800 44px Roboto, Arial, sans-serif', 'italic 900 44px Roboto, Arial, sans-serif', 'italic 700 44px Roboto, Arial, sans-serif', 'italic 400 44px Roboto, Arial, sans-serif',
  '800 44px Roboto, Arial, sans-serif', '900 44px Roboto, Arial, sans-serif', 'italic 800 44px Arial', 'italic 800 44px "Liberation Sans"', 'italic 800 44px sans-serif', 'italic 800 44px ApexMenu', 'italic 800 44px Inter'];
const r = await pg.evaluate((fonts) => {
  const c = document.createElement('canvas'); c.width = 900; c.height = 60 * fonts.length; const g = c.getContext('2d');
  g.fillStyle = '#16204a'; g.fillRect(0, 0, c.width, c.height); g.textBaseline = 'middle';
  const out = [];
  fonts.forEach((f, i) => { g.font = f; g.fillStyle = '#d6dde8'; g.fillText('HEADLAMPS', 10, 30 + 60 * i); out.push([f, g.font, Math.round(g.measureText('HEADLAMPS').width * 100) / 100]);
    g.font = '12px monospace'; g.fillStyle = '#8f8'; g.fillText(f, 420, 30 + 60 * i); });
  c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999'; c.id = '__ft'; document.body.appendChild(c);
  return { out, ua: navigator.userAgent, faces: [...document.fonts].map(f => f.family + ' ' + f.style + ' ' + f.weight + ' ' + f.status), chk: fonts.map(f => document.fonts.check(f)) };
}, fonts);
console.log(JSON.stringify(r, null, 1));
await (await pg.$('#__ft')).screenshot({ path: path.join(here, 'fonts.png') });
await br.close();
