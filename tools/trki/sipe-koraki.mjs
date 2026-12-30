// Slike šip po trkih (#2098 K212): za vsako vozilo en list, 4 stolpci (cel avto / po 1. večjem trku / po 2. / po vseh) v dveh vrstah
// (kamera za avtom z izrezom avta; levi bok spredaj od blizu). Trki so neposredni večji udarci (PANE.big): 1. v nos, 2. v levi bok,
// nato izmenično desno, zadaj, levo, dokler niso razbite vse šipe.
//   node tools/trki/sipe-koraki.mjs vortex,kaze [--out mapa] [--ime po] [--root pot-do-druge-kopije-igre (slike »prej«)]
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import { serve, launch, openGame, startTrack, ROOT as GAME } from '../../tests/browser/lib.mjs';

const REPO = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2), flag = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null; };
const OUT = path.resolve(REPO, flag('--out') || 'test-results/sipe-koraki'), ime = flag('--ime') || 'po', root = flag('--root');
const ids = (args[0] || 'vortex,kaze').split(',');
const srv = await serve(root ? path.resolve(root) : GAME);
const browser = await launch();
try {
  for (const id of ids) {
    const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', zoom: 1.2, damage: 2, weather: 'dry', carDet: 'high' }, { width: 960, height: 540 }, { seed: 7 });
    await page.evaluate(({ id }) => { const g = window.__game; g.S.car = Core.MODELS.findIndex(m => m.id === id); g.S.camera = 'chase'; }, { id });
    await startTrack(page, 'jezero');
    const res = await page.evaluate(async () => {
      const g = window.__game, raf = () => new Promise(r => requestAnimationFrame(r)), R = g.race, P = R.player, M = P.m, hl = M.len / 2, hw = M.wid / 2, W = 1920;
      g.pause(); for (let k = 0; k < 12 && (R.state !== 'racing' || R.time < 5); k++) { g.sim(1, true); await raf(); }
      for (let k = 0; k < 8; k++) { g.resume(); await raf(); g.pause(); }
      const still = (sec) => { for (let i = 0; i < sec * 120; i++) { for (const c of R.cars) { c.vx = 0; c.vz = 0; c.w = 0; } P.inThr = 0; P.inBrk = 1; P.inSteer = 0; R.step(1 / 120); } };
      const settle = (n) => { for (let k = 0; k < n; k++) { still(1 / 60); Render.frame(1 / 60, 1, P, 'chase', {}); } };
      const inset = () => { const c = Render.snapshot(P, 'chase', W);
        const p = new THREE.Vector3(P.x, (P.y || 0) + 0.6, P.z).project(Render.camera), cx = (p.x * 0.5 + 0.5) * c.width, cy = (0.5 - p.y * 0.5) * c.height, w = c.width * 0.16, h = w * 9 / 16;
        const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const x = o.getContext('2d'); x.drawImage(c, 0, 0);
        x.drawImage(c, cx - w / 2, cy - h / 2, w, h, c.width - w * 2.5 - 12, 12, w * 2.5, h * 2.5); x.strokeStyle = '#ffd640'; x.lineWidth = 4; x.strokeRect(c.width - w * 2.5 - 12, 12, w * 2.5, h * 2.5);
        return o.toDataURL('image/png'); };
      const at = (f, r, y) => { const ch = Math.cos(P.h), sh = Math.sin(P.h); return [P.x + ch * f - sh * r, (P.y || 0) + y, P.z + sh * f + ch * r]; };
      const shot = (cp, ct, fov) => { const hid = R.cars.filter(c => c !== P).map(c => Render.viewOf(c)).filter(v => v && v.grp.visible);
        for (const v of hid) v.grp.visible = false;
        Render.setShot({ px: cp[0], py: cp[1], pz: cp[2], tx: ct[0], ty: ct[1], tz: ct[2], fov: fov || 38, fogD: 90, near: 0.2 });
        const u = Render.snapshot(P, 'chase', W).toDataURL('image/png'); Render.setShot(null); for (const v of hid) v.grp.visible = true; return u; };
      const quarter = () => shot(at(hl + 1.9, -hw - 2.6, 1.7), at(-0.05 * hl, 0, 0.8), 36);
      const PL = Core.panesOf ? Core.panesOf(M) : [{ id: 'W' }, { id: 'R' }, { id: 'L' }, { id: 'D' }];
      const outOf = () => P.pane ? PL.filter((q, i) => P.pane.out[i]).map(q => q.id).join(' ') : ['W', 'R', 'L', 'D'].filter((q, i) => P.winOut[i]).join(' ');
      const nOut = () => P.pane ? P.pane.out.filter(Boolean).length : P.winOut.filter(Boolean).length;
      const big = ((Core.PANE && Core.PANE.big) || 3) * 1.02 / Core.hitsOf(M) / (M.dmgK || 1);
      const knock = (u, w) => { Core.applyDamage(P, big, u * hl, w * hw); settle(90); };
      P.vx = 0; P.vz = 0; P.w = 0; still(0.5); R.repairCar(P); settle(150);
      const out = [], take = (label) => out.push({ label: label + ' · razbite: ' + (outOf() || 'nobena') + ' (' + nOut() + '/' + PL.length + ') · poškodbe ' + Math.round(P.dmg * 100) + ' %', a: inset(), b: quarter() });
      take('cel avto');
      knock(1, -0.2); take('po 1. večjem trku (nos)');
      knock(0.1, -1); take('po 2. večjem trku (levi bok)');
      const seq = [[0, 1], [-1, 0], [-0.5, -1], [0.4, 1], [-0.6, 1], [0.5, -1]]; let n = 2;
      while (nOut() < PL.length && n < 40) { const s = seq[(n - 2) % seq.length]; knock(s[0], s[1]); n++; }
      take('po vseh trkih (' + n + ')');
      const tw = 960, th = 540, c = document.createElement('canvas'); c.width = tw * out.length; c.height = 2 * th + 56; const x = c.getContext('2d'); x.fillStyle = '#0d1117'; x.fillRect(0, 0, c.width, c.height);
      for (let q = 0; q < out.length; q++) { let r = 0; for (const src of [out[q].a, out[q].b]) { const im = new Image(); await new Promise(z => { im.onload = z; im.src = src; }); x.drawImage(im, q * tw, 56 + r++ * th, tw, th); }
        x.fillStyle = '#e8eef4'; x.font = 'bold 19px sans-serif'; x.fillText(M.name + ' · ' + out[q].label.split(' · ')[0], q * tw + 8, 22); x.font = '17px sans-serif'; x.fillText(out[q].label.split(' · ').slice(1).join(' · '), q * tw + 8, 46); }
      return { sheet: c.toDataURL('image/webp', 0.86), labels: out.map(o => o.label), n, wreck: P.wreck && P.wreck.out ? 1 : 0, dmg: P.dmg };
    });
    fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, id + '-sipe-' + ime + '.webp'), Buffer.from(res.sheet.split(',')[1], 'base64'));
    console.log(id, ime, res.labels.join(' | '), errors.length ? 'NAPAKE: ' + errors.slice(0, 3).join(' ; ') : '');
    await page.close();
  }
} finally { await browser.close(); srv.close(); }
