// ph/m33/fonts3.mjs: širine napisa v kandidatih pisav (tudi Roboto iz datotek igre, naložen kot FontFace) in slika vzorcev.
import fs from 'node:fs';
import path from 'node:path';
import { openPh, W } from '../open_km.mjs';
const q = 'proga=Jezero&pcm=-0.5&ttd=1.4&cl=arc&c4=1&dm=a&rr=4.1&rs=1.1&pcz=1&zp=1&zh=6&zk=0.8&zg=1.3&zn=0.132&zm=0.055&zi=0.14&car=ris&color=1c5fd6';
const { br, pg } = await openPh({ dsf: 1, url: 'file://' + W + '/game_k28/garaza.html?' + q });
const r = await pg.evaluate(async () => {
  const out = {};
  for (const [st, f] of [['italic', 'fonts/roboto-italic-latin.woff2'], ['normal', 'fonts/roboto-normal-latin.woff2']]) {
    const ff = new FontFace('RobotoGame', `url(${f})`, { style: st, weight: '400 900' }); await ff.load(); document.fonts.add(ff);
  }
  const F = ['italic 800 112px "Liberation Sans"', 'italic 800 112px RobotoGame', 'italic 700 112px RobotoGame', 'italic 900 112px RobotoGame', 'italic 400 112px RobotoGame', '900 112px RobotoGame', '900 112px "Liberation Sans"',
    'italic 800 112px Carlito', 'italic 800 112px FreeSans', 'italic 800 112px Loma', 'italic 800 112px Inter', 'italic 800 112px "DejaVu Sans"', 'italic 800 112px "Inter Display"', 'italic 800 112px Caladea', 'italic 800 112px system-ui'];
  const c = document.createElement('canvas'); c.width = 1100; c.height = F.length * 130 + 10; const g = c.getContext('2d'); g.fillStyle = '#16204a'; g.fillRect(0, 0, c.width, c.height);
  F.forEach((f, i) => { g.font = f; out[f] = +g.measureText('HEADLAMPS').width.toFixed(2); g.fillStyle = '#e9eef6'; g.textBaseline = 'alphabetic'; g.fillText('HEADLAMPS', 10, 100 + i * 130); g.font = '14px monospace'; g.fillStyle = '#ff0'; g.fillText(f + '  w=' + out[f], 10, 124 + i * 130); });
  return { out, url: c.toDataURL('image/png') };
});
fs.writeFileSync(path.join(W, 'ph/m33/fonts3.png'), Buffer.from(r.url.split(',')[1], 'base64'));
console.log(JSON.stringify(r.out, null, 1));
await br.close();
