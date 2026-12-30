// Slike poškodb po številu trkov (odločitev uporabnika 14. 12. 2026: avto zdrži ~100 trkov, že prvi rahel dotik pusti prasko, vsak
// naslednji trk se vidi malo bolj). Za vsak avto na Jezeru (dirka ustavljena): čist, en rahel dotik (ob ograjo z levim bokom, pod
// pragom škode), nato 10, 50 in 100 trkov (ista zasejana vrsta: kje in kako močno, mediana surovega udarca 3,5 %, povprečje 7,3 %, kot v
// dirkah: tools/trki/udarci.js). Pogledi: kamera za avtom (avto povečan v kotu), od blizu levi bok in nos.
//   node tools/trki/praske.mjs [avto,…] [--out mapa] [--ime pripona] [--hm touch=0.3,r0=0.09,…]
//   GAME_ROOT=<druga kopija igre> … : ista vrsta na starejši različici (slike »prej«)
// V mapi (privzeto docs/slike/trki-100): <avto>-<pripona>.webp (list vseh stanj) in <avto>-<pripona>-dotik.webp (dotik od blizu).
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import { serve, launch, openGame, startTrack, ROOT as GAME } from '../../tests/browser/lib.mjs';

const REPO = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2), flag = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null; };
const OUT = path.resolve(REPO, flag('--out') || 'docs/slike/trki-100'), ime = flag('--ime') || 'po', hm = flag('--hm');
const ids = (args[0] || 'kolibri,kaze').split(',');
const save = (file, dataUrl) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(dataUrl.split(',')[1], 'base64')); };

const srv = await serve(GAME);
const browser = await launch();
try {
  for (const id of ids) {
    const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', zoom: 1.2, damage: 2, weather: 'dry' }, { width: 960, height: 540 }, { seed: 7 });
    await page.evaluate(({ id, hm }) => { const g = window.__game; g.S.car = Core.MODELS.findIndex(m => m.id === id); g.S.camera = 'chase';
      if (hm && Render.HM) for (const kv of hm.split(',')) { const [k, v] = kv.split('='); Render.HM[k] = +v; } }, { id, hm });   // (before the race: the shader takes its own at the first frame)
    await startTrack(page, 'jezero');
    const res = await page.evaluate(async ({ hm }) => {
      const g = window.__game, raf = () => new Promise(r => requestAnimationFrame(r)), R = g.race, P = R.player, M = P.m, hl = M.len / 2, hw = M.wid / 2;
      g.pause(); for (let k = 0; k < 12 && (R.state !== 'racing' || R.time < 5); k++) { g.sim(1, true); await raf(); }
      for (let k = 0; k < 8; k++) { g.resume(); await raf(); g.pause(); }
      const still = (sec) => { for (let i = 0; i < sec * 120; i++) { for (const c of R.cars) { c.vx = 0; c.vz = 0; c.w = 0; } P.inThr = 0; P.inBrk = 1; P.inSteer = 0; R.step(1 / 120); } };
      const settle = (n) => { for (let k = 0; k < n; k++) { still(1 / 60); Render.frame(1 / 60, 1, P, 'chase', {}); } };
      const inset = () => { const c = Render.snapshot(P, 'chase', 960);
        const p = new THREE.Vector3(P.x, (P.y || 0) + 0.6, P.z).project(Render.camera), cx = (p.x * 0.5 + 0.5) * c.width, cy = (0.5 - p.y * 0.5) * c.height, w = c.width * 0.16, h = w * 9 / 16;
        const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const x = o.getContext('2d'); x.drawImage(c, 0, 0);
        x.drawImage(c, cx - w / 2, cy - h / 2, w, h, c.width - w * 2.5 - 6, 6, w * 2.5, h * 2.5); x.strokeStyle = '#ffd640'; x.lineWidth = 2; x.strokeRect(c.width - w * 2.5 - 6, 6, w * 2.5, h * 2.5);
        return o.toDataURL('image/png'); };
      const at = (f, r, y) => { const ch = Math.cos(P.h), sh = Math.sin(P.h); return [P.x + ch * f - sh * r, (P.y || 0) + y, P.z + sh * f + ch * r]; };
      const side = () => shot(at(0, -hw - 0.8 * M.len, 1.2), at(0, 0, 0.5)), front = () => shot(at(hl + 0.65 * M.len, 0, 1.2), at(0, 0, 0.5));   // (square on: the left flank, the nose)
      const shot = (cp, ct) => { const hid = R.cars.filter(c => c !== P).map(c => Render.viewOf(c)).filter(v => v && v.grp.visible);
        for (const v of hid) v.grp.visible = false;
        Render.setShot({ px: cp[0], py: cp[1], pz: cp[2], tx: ct[0], ty: ct[1], tz: ct[2], fov: 38, fogD: 90, near: 0.3 });
        const u = Render.snapshot(P, 'chase', 960).toDataURL('image/png'); Render.setShot(null); for (const v of hid) v.grp.visible = true; return u; };
      // the seeded series of knocks: where on the car (front 45 %, a side 20 % each, the rear 15 %) and how hard (raw, as the core's formulas give)
      let sd = 20261214; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.2831853 * rnd());
      const kOf = () => Core.HITS ? 1 / ((Core.rawOf ? Core.rawOf(M) : Core.HITS.avg) * Core.hitsOf(M) * (M.dmgK || 1)) : (M.knockK || 1);
      const hit = () => { const u = rnd(), t = rnd() * 2 - 1, raw = Math.min(0.6, 0.035 * Math.exp(1.21 * gauss()));
        const [lx, lz] = u < 0.45 ? [hl, t * hw] : u < 0.65 ? [t * hl, -hw] : u < 0.85 ? [t * hl, hw] : [-hl, t * hw];
        Core.applyDamage(P, raw * kOf(), lx, lz); };
      const touch = () => { const ch = Math.cos(P.h), sh = Math.sin(P.h), lx = -0.12 * hl, lz = -hw; P.fxWall = 1.2; P.wallX = P.x + ch * lx - sh * lz; P.wallZ = P.z + sh * lx + ch * lz; Render.frame(1 / 60, 1, P, 'chase', {}); };
      P.vx = 0; P.vz = 0; P.w = 0; still(0.5); R.repairCar(P); settle(150);
      const out = [], take = (label) => out.push({ label: label + ' · ' + Math.round(P.dmg * 100) + ' %', a: inset(), b: side(), c: front() });
      take('čist');
      touch(); settle(90); const near = shot(at(-0.12 * hl + 0.7, -hw - 1.9, 1.05), at(-0.12 * hl, -hw, 0.5)); take('en rahel dotik (levi bok)');
      let n = 0; for (const N of [10, 50, 100]) { while (n < N) { hit(); n++; if (n % 5 === 0) settle(1); } settle(150); take(N + ' trkov'); }
      // the sheet: a row a state
      const tw = 640, th = 360, c = document.createElement('canvas'); c.width = tw * 3; c.height = out.length * (th + 20); const x = c.getContext('2d'); x.fillStyle = '#0d1117'; x.fillRect(0, 0, c.width, c.height);
      for (let r = 0; r < out.length; r++) { let q = 0; for (const src of [out[r].a, out[r].b, out[r].c]) { const im = new Image(); await new Promise(z => { im.onload = z; im.src = src; }); x.drawImage(im, q++ * tw, r * (th + 20) + 20, tw, th); }
        x.fillStyle = '#e8eef4'; x.font = 'bold 14px sans-serif'; x.fillText(M.name + ' · ' + out[r].label, 6, r * (th + 20) + 15); }
      const im = new Image(); await new Promise(z => { im.onload = z; im.src = near; }); const d = document.createElement('canvas'); d.width = im.width; d.height = im.height; d.getContext('2d').drawImage(im, 0, 0);
      return { sheet: c.toDataURL('image/webp', 0.86), near: d.toDataURL('image/webp', 0.88), dmg: P.dmg, wreck: !!P.wreck, labels: out.map(o => o.label) };
    }, { hm });
    save(path.join(OUT, id + '-' + ime + '.webp'), res.sheet); save(path.join(OUT, id + '-' + ime + '-dotik.webp'), res.near);
    console.log(id, ime, res.labels.join(' | '), errors.length ? 'NAPAKE: ' + errors.slice(0, 3).join(' ; ') : '');
    await page.close();
  }
} finally { await browser.close(); srv.close(); }
