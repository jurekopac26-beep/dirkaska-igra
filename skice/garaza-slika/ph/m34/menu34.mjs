// ph/m34/menu34.mjs: the part menu of the garage (DOM, drawn by the game itself) captured alone, on black and on white,
//   for the pictures of the state after a tap (message 34, Matej 13. 12.: the car as bought). alpha = 1 - (w - k) / 255,
//   premultiplied colour = k (the method of ph/btn and ph/m25/hud). The menu object is the one the game's own tap opened
//   (info.json of the click render, post.click.menu); openMenu draws it, the class 'on' is set without the transition.
// usage: node ph/m34/menu34.mjs <name> <lo|hi> '<menu json>'      e.g.  node ph/m34/menu34.mjs krilo lo '{"el":"krilo","key":null,"car":true}'
//   out: ph/m34/menu/<name>_<lo|hi>/k.png, w.png, menu.json      (lo 1080 x 2340, hi 2160 x 4680)
import fs from 'node:fs';
import path from 'node:path';
import { openPh, twoFrames, W } from '../open_km.mjs';
const name = process.argv[2], res = process.argv[3] || 'lo', menu = JSON.parse(process.argv[4] || '{}');
const ref = JSON.parse(fs.readFileSync(path.join(W, 'ph/m33/opt_ref.json'), 'utf8'));
const q = Object.assign({}, ref.q, { zt: '20.63', ztc: '0,3.7943245660988767,8.109723736048965', ra: '0' }, process.env.CAR ? { car: process.env.CAR } : {});
const dsf = res === 'hi' ? 5.625 : 2.8125;
const url = 'file://' + W + '/game_k33/garaza.html?' + Object.entries(q).map(([k, v]) => k + '=' + v).join('&');
const out = path.join(W, 'ph/m34/menu', name + '_' + res);
fs.mkdirSync(out, { recursive: true });
const { br, pg } = await openPh({ dsf, url });
if (process.env.MCSS) await pg.addStyleTag({ content: process.env.MCSS });   // optional extra css (e.g. a menu at the side: tried for the spoiler, cut text, not used)
const info = await pg.evaluate((m) => {
  const gz = window.__garage, S = gz.S, car = S.cars[S.car];
  S.guide = 1; if (car) car.own = true; if (S.rent === S.car) S.rent = null; gz.render();
  gz.openMenu(Object.assign({}, m));
  const box = document.getElementById('g-menu'); box.style.transition = 'none'; box.classList.add('on');
  const r = box.getBoundingClientRect(), tx = (e) => e.textContent.trim().replace(/\s+/g, ' ');
  return { menu: gz.menu ? { el: gz.menu.el, sel: gz.menu.sel, tab: gz.menu.tab, part: gz.menu.part, key: gz.menu.key } : null,
    cls: box.className, rect: [r.x, r.y, r.width, r.height].map((v) => +v.toFixed(2)),
    head: [...box.querySelectorAll('.g-mh, .g-mt')].map((e) => tx(e).slice(0, 160)),
    tiles: [...box.querySelectorAll('.g-tl')].map((e) => tx(e).slice(0, 60)),
    btns: [...box.querySelectorAll('button')].filter((e) => !e.classList.contains('g-tl')).map((e) => tx(e).slice(0, 50)),
    low: document.getElementById('g-low').className };
}, menu);
const css = (bg) => 'body *:not(#g-menu):not(#g-menu *){visibility:hidden!important} #g-menu{visibility:visible!important} html,body{background:' + bg + '!important}';
let st = await pg.addStyleTag({ content: css('#000') });
await twoFrames(pg); await pg.screenshot({ path: path.join(out, 'k.png') });
await pg.evaluate((e) => e.remove(), st);
st = await pg.addStyleTag({ content: css('#fff') });
await twoFrames(pg); await pg.screenshot({ path: path.join(out, 'w.png') });
info.q = q; info.dsf = dsf;
fs.writeFileSync(path.join(out, 'menu.json'), JSON.stringify(info, null, 1));
console.log(JSON.stringify(info));
await br.close();
