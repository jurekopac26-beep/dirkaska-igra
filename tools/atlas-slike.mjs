// The career map's ready pictures (1. 1. 2027, the map opens at once): for the landscape screen (l) and the portrait one (p) the ground's
// texture (assets/menu/atlas-tla-*.webp; painting it in the game took 3 to 12 seconds) and the still picture of the first view
// (atlas-slika-*.webp), which stands on the screen until the world is drawn over it, with the places' tops for the capsules' pins. All of it
// is baked from the game's own code (MenuAtlas._peci); js/kariera-atlas-slike.js says what the pictures were made from, and its stamp is in
// their addresses, so sw.js never shows an old one.
// After every change of the map's world (js/kariera-atlas-svet.js, js/kariera-atlas-elementi.js, the camera or the tones in
// js/kariera-atlas-zemljevid.js):  node tools/atlas-slike.mjs        (about a minute; tests/kariera-atlas-slike.test.js says when)
//                                  node tools/atlas-slike.mjs --check   only says whether the pictures are of today's world
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
// what the pictures are made from: the world, the dioramas, and of the map itself the tones, the lights and the camera
export function zig() {
  const z = read('js/kariera-atlas-zemljevid.js'), del = (a, b) => { const i = z.indexOf(a), j = z.indexOf(b, i); if (i < 0 || j < 0) throw new Error('js/kariera-atlas-zemljevid.js: ' + a); return z.slice(i, j); };
  const deli = [del('function toni(', "// the ground's ready picture"), del('const scene = s.scene', 's.verts = w.verts'), del('const kamera =', '// the still picture')];
  return createHash('sha256').update([read('js/kariera-atlas-svet.js'), read('js/kariera-atlas-elementi.js'), ...deli].join('\0')).digest('hex').slice(0, 8);
}
export const IZ = 'js/kariera-atlas-slike.js';
const SLIKE = { l: [2430, 900], p: [1040, 1300] };   // (the still: the widest phone is 2.4 : 1, the widest upright tablet .8; cut at the sides elsewhere)

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const h = zig();
  if (process.argv.includes('--check')) { const da = fs.existsSync(path.join(ROOT, IZ)) && read(IZ).includes("'" + h + "'"); console.log(da ? 'ok ' + h : 'old: node tools/atlas-slike.mjs'); process.exit(da ? 0 : 1); }
  const { serve, launch, openGame } = await import('../tests/browser/lib.mjs');
  const srv = await serve(), browser = await launch(), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-slike-'));
  try {
    const peci = async (k) => {
      const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0 }, { width: 800, height: 600 }, { menu: true });
      const r = await page.evaluate(([narrow, w, h]) => {
        const q = MenuAtlas._peci(narrow, w, h), d = q.tla.data; let b = ''; for (let i = 0; i < d.length; i += 32768) b += String.fromCharCode.apply(null, d.subarray(i, i + 32768));
        return { b: btoa(b), w: q.tla.width, h: q.tla.height, tops: q.tops, png: q.slika.toDataURL('image/png').split(',')[1] };
      }, [k === 'p', ...SLIKE[k]]);
      fs.writeFileSync(path.join(tmp, k + '.rgba'), Buffer.from(r.b, 'base64')); fs.writeFileSync(path.join(tmp, k + '.png'), Buffer.from(r.png, 'base64'));
      const tla = `assets/menu/atlas-tla-${k}.webp`, slika = `assets/menu/atlas-slika-${k}.webp`;
      execFileSync('python3', ['-I', '-c', `import sys
from PIL import Image
raw,w,h,png,tla,slika=sys.argv[1:]
a=Image.frombytes('RGBA',(int(w),int(h)),open(raw,'rb').read())
if a.getchannel('A').getextrema()==(255,255): a=a.convert('RGB')
a.save(tla,quality=90,method=6)
Image.open(png).save(slika,quality=86,method=6)`, path.join(tmp, k + '.rgba'), String(r.w), String(r.h), path.join(tmp, k + '.png'), path.join(ROOT, tla), path.join(ROOT, slika)]);
      console.log(k, r.w + ' × ' + r.h, ...[tla, slika].map((f) => f + ' ' + Math.round(fs.statSync(path.join(ROOT, f)).size / 1024) + ' kB'));
      const t = Object.entries(r.tops).map(([id, p]) => `${id}: { x: ${+p.x.toFixed(3)}, y: ${+p.y.toFixed(3)}, z: ${+p.z.toFixed(3)} }`).join(', ');
      return `    ${k}: { tla: '${tla}?' + Z, slika: '${slika}?' + Z, tops: { ${t} } },`;
    };
    const [l, p] = await Promise.all(['l', 'p'].map(peci));
    fs.writeFileSync(path.join(ROOT, IZ), `/* The career map's ready pictures: MADE BY node tools/atlas-slike.mjs, do not edit. l = the landscape screen, p = the portrait one:
   tla = the ground's texture, slika = the still picture of the first view, tops = the places' tops (the capsules' pins);
   Z = the stamp of the code they were made from (tests/kariera-atlas-slike.test.js) */
(function () {
  'use strict';
  const Z = '${h}';
  window.AtlasSlike = {
${l}
${p}
  };
})();
`);
  } finally { await browser.close(); await srv.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
}
