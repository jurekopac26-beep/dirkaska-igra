// ph/m33/fonts2.mjs: meri širino napisa (italic 800) pred dodatkom sloga iz rend28 in po njem ter po vsakem koraku priprave.
import path from 'node:path';
import { openPh, W } from '../open_km.mjs';
const q = 'proga=Jezero&pcm=-0.5&ttd=1.4&cl=arc&c4=1&dm=a&rr=4.1&rs=1.1&pcz=1&zp=1&zh=6&zk=0.8&zg=1.3&zn=0.132&zm=0.055&zi=0.14&car=ris&color=1c5fd6';
const { br, pg } = await openPh({ dsf: 2.8125, url: 'file://' + W + '/game_k28/garaza.html?' + q });
const meas = (tag) => pg.evaluate((tag) => {
  const out = { tag };
  const c1 = document.createElement('canvas'), g1 = c1.getContext('2d');
  const F = ['italic 800 112px Roboto, Arial, sans-serif', 'italic 400 112px Roboto, Arial, sans-serif', '900 112px Roboto, Arial, sans-serif', 'italic 800 112px Arial', 'italic 800 112px "Liberation Sans"', 'italic 700 112px Roboto, Arial, sans-serif', 'italic bold 112px Roboto, Arial, sans-serif'];
  out.detached = F.map(f => { g1.font = f; return +g1.measureText('HEADLAMPS').width.toFixed(2); });
  const c2 = document.createElement('canvas'); document.body.appendChild(c2); const g2 = c2.getContext('2d');
  out.attached = F.map(f => { g2.font = f; return +g2.measureText('HEADLAMPS').width.toFixed(2); });
  c2.remove();
  out.bodyFont = getComputedStyle(document.body).fontFamily; out.htmlFont = getComputedStyle(document.documentElement).fontFamily;
  return out;
}, tag);
console.log(JSON.stringify(await meas('after load')));
await pg.addStyleTag({ content: 'body *{visibility:hidden!important} .__keep{visibility:visible!important} html,body{background:#000!important}' });
console.log(JSON.stringify(await meas('after style tag')));
for (const f of ['ph/m18/mon_m.js', 'ph/m25/fix41_25.js', 'ph/m25/svc25.js', 'ph/m31/wash31.js']) { await pg.addScriptTag({ path: path.join(W, f) }); console.log(JSON.stringify(await meas('after ' + f))); }
await br.close();
