// ph/m33/atlas.mjs: shrani platna (canvas) tekstur iz prizora garaže in izmeri širino napisa v nizih pisav iz garaže.
//   node ph/m33/atlas.mjs <izhodna mapa> [dodatni parametri URL]
import fs from 'node:fs';
import path from 'node:path';
import { openPh, W } from '../open_km.mjs';
const out = path.resolve(W, process.argv[2] || 'ph/m33/atlas'); fs.mkdirSync(out, { recursive: true });
const q = 'proga=Jezero&pcm=-0.5&ttd=1.4&cl=arc&c4=1&dm=a&rr=4.1&rs=1.1&pcz=1&zp=1&zh=6&zk=0.8&zg=1.3&zn=0.132&zm=0.055&zi=0.14&car=ris&color=1c5fd6' + (process.argv[3] ? '&' + process.argv[3] : '');
const { br, pg } = await openPh({ dsf: 2.8125, url: 'file://' + W + '/game_k28/garaza.html?' + q });
const r = await pg.evaluate(() => {
  const res = { tex: [], meas: {} };
  Garage3D.scene.children.forEach((o, i) => {
    const m = o.material && o.material.map; if (!m || !m.image || !(m.image instanceof HTMLCanvasElement)) return;
    res.tex.push({ i, w: m.image.width, h: m.image.height, ro: o.renderOrder, verts: o.geometry && o.geometry.attributes.position.count, url: m.image.toDataURL('image/png') });
  });
  const g = document.createElement('canvas').getContext('2d');
  ['italic 800 112px Roboto, Arial, sans-serif', 'italic 400 112px Roboto, Arial, sans-serif', 'italic 800 88px Roboto, Arial, sans-serif', '900 72px Roboto, Arial, sans-serif', 'italic 800 112px Inter', 'italic 800 112px sans-serif'].forEach((f) => { g.font = f; res.meas[f] = [g.font, g.measureText('HEADLAMPS').width]; });
  res.fonts = [...document.fonts].map(f => [f.family, f.style, f.weight, f.status]);
  res.sheets = [...document.styleSheets].map(s => s.href);
  return res;
});
r.tex.forEach((t) => { fs.writeFileSync(path.join(out, 'tex_' + t.i + '.png'), Buffer.from(t.url.split(',')[1], 'base64')); delete t.url; });
console.log(JSON.stringify(r, null, 1));
await br.close();
