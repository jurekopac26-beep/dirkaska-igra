// Which parts of the shop change nothing one can see on a car, and which hang in the air or stick out (28. 12. 2026, garaza/kolesa-sedem-2812:
// »v garaži na sedmih avtih zamenjana kolesa niso vidna«): every car in play drawn by the game in the browser (Render.carShot, the menu's
// own picture) as from the works and with each kind of part (its strongest option, then a middle one), the two pictures compared.
//   node tools/deli-vidni.mjs [ids|sedem] [json file]     (no ids: every car; ~15 s a car, so a few cars a run, several runs side by side)
// Per car:  NIČ    a part the car has a mount for, nothing of it to be seen from any side (this must stay empty)
//           majhno a part seen only from either side, the front, the back or from above (a small one: a cap, an antenna, a
//                  tow hook), or a wheel's part only behind open rims (the stock wheel has a full cover)
//           pod    a part under the bonnet or at the axles, and the smoke's colour: seen in the garage or in a drift only (as it should be)
//           brez   a part the car has no mount for (the garage does not offer it) or one the game does not draw (DELI.has)
// Then the node half (tests/deli-vidni.test.js, the same cars): the parts that float or stick out. Exit 1 when either finds something.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, openGame, REPO } from '../tests/browser/lib.mjs';
const SEDEM = 'kaze,rally,muscle,ev,truck,lm,formula', PX = 5, POD = ['filter_zraka', 'cip', 'turbo', 'akumulator', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum'], KOLO = ['celjusti', 'zavore', 'matice'];   // (PX: a picture 256 x 144, this many points changed or fewer = not seen)
const arg = process.argv[2] === 'sedem' ? SEDEM : process.argv[2] || '', srv = await serve(), browser = await launch();
let bad = 0; const out = {};
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { carId: 'levs', carV: 3, color: 0 }, { width: 640, height: 360 });
  const ids = arg ? arg.split(',') : await page.evaluate(() => Core.MODELS.filter(m => !m.retired).map(m => m.id));
  for (const id of ids) {
    const r = out[id] = await page.evaluate(({ id, PX, POD, KOLO }) => {
      const M = Core.MODELS.find(m => m.id === id), mo = DELI.mounts(M) || {}, W = 256, H = 144, base = {}, r = { nic: [], majhno: [], pod: [], brez: [] };
      const LEVO = { p: [0.4, 1.2, -9], t: [0, 0.8, 0], fov: Math.min(60, 2 * Math.atan(M.len * 0.6 / 9 / (W / H)) * 57.3) };   // (carShot's own views all show the right side)
      const sh = (deli, view) => Render.carShot({ id, color: 0xc0392b, deli, view: view === 'levo' ? 'side' : view, cam: view === 'levo' ? LEVO : null, w: W, h: H, floor: false, blob: false, grid: false, bg: 0x8899aa }).getContext('2d').getImageData(0, 0, W, H).data;
      const dif = (deli, v) => { const b = base[v] || (base[v] = sh({}, v)), d = sh(deli, v); let c = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - b[i]) + Math.abs(d[i + 1] - b[i + 1]) + Math.abs(d[i + 2] - b[i + 2]) > 24) c++; return c; };
      for (const { id: el } of DELI_DATA.elementi) {
        if (!mo[el] || !DELI.has(el)) { r.brez.push(el); continue; }
        const seen = (V) => V.some(v => [16, 6].some(n => dif({ [el]: n }, v) > PX)), odprta = () => ['side', '34r'].some(v => { const a = sh({ platisca: 10 }, v), b = sh({ platisca: 10, [el]: 16 }, v); let c = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) c++; return c > PX; });
        if (POD.includes(el)) r.pod.push(el);
        else if (!seen(['34f', '34r'])) (seen(['side', 'levo', 'rear', 'front', 'top']) || (KOLO.includes(el) && odprta()) ? r.majhno : r.nic).push(el);
      }
      return r; }, { id, PX, POD, KOLO });
    bad += r.nic.length; console.log(id.padEnd(12), 'NIČ:', r.nic.join(' ') || '-', '| majhno:', r.majhno.join(' ') || '-', '| pod:', r.pod.length, '| brez:', r.brez.join(' ') || '-');
  }
  if (errors.length) { bad++; console.log('napake v igri:', errors.slice(0, 3)); }
} finally { await browser.close(); await srv.close(); }
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
for (const a of arg ? [arg] : ['', '2', '3']) { const n = spawnSync(process.execPath, [path.join(REPO, 'tests/deli-vidni.test.js'), ...(a ? [a] : [])], { encoding: 'utf8' }); if (n.status) bad++; console.log((n.stdout + n.stderr).split('\n').filter(l => /FAIL|FLOAT|^OK|\d+\/\d+/.test(l)).join('\n').slice(0, 4000)); }
console.log(bad ? 'NAPAKE: ' + bad : 'V redu.'); process.exit(bad ? 1 : 0);
