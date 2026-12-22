// Slike odpadlih delov (vprašanje uporabnika 14. 12. 2026: »Ali naj deli razen vrat nad 70 % poškodb še odpadajo po obstoječem pravilu? Naredi slike,
// kateri deli odpadejo«). Za vsak avto na Jezeru (dirka ustavljena), vsakič s popravljenim avtom: neposredni udarci (Core.applyDamage, mimo lestvice
// 100 udarcev) v nos, v zadek, v levi bok in naokrog; slika tik pod 70 % poškodb, nad 70 % in pri ~90 %. Pod vsako sliko seznam delov, ki so odpadli
// (c.lost). List: 4 vrste (kam udarci) × 3 stolpci (poškodbe).
//   node tools/trki/odpadli-slike.mjs [avto,…] [--out mapa] [--ime pripona] [--pravilo zdaj|vrata|odbijaca] [--vrste 0,1,2,3]
// --pravilo: slike možnosti, brez spremembe kode igre (igra teče iz začasne kopije z zakrpanim js/core.js): »vrata« = razen vrat, ogledal in drobnih
// delov ne odpade nič (tudi nad 70 % ne); »odbijaca« = nad 70 % odpadeta samo odbijača, pokrovi in spojler ostanejo na avtu.
// V mapi (privzeto docs/slike/trki-100): <avto>-odpadli-<pripona>.webp
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import url from 'node:url';
import { serve, launch, openGame, startTrack, ROOT as GAME } from '../../tests/browser/lib.mjs';

const REPO = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2), flag = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null; };
const OUT = path.resolve(REPO, flag('--out') || 'docs/slike/trki-100'), ime = flag('--ime') || 'zdaj';
const pravilo = flag('--pravilo') || 'zdaj', vrste = (flag('--vrste') || '0,1,2,3').split(',').map(Number);
const ids = (args[0] || 'kolibri,panter').split(',');
const KRPE = { zdaj: null, vrata: [['MASK_DMG = 0.7;', 'MASK_DMG = 9;']], odbijaca: [['!(c.dmg >= MASK_DMG)', "!(c.dmg >= ((name === 'bumperF' || name === 'bumperR') ? MASK_DMG : 9))"]] };
if (!(pravilo in KRPE)) throw new Error('neznano pravilo: ' + pravilo);
// (začasna kopija igre: same povezave, le js/core.js je zakrpan prepis)
const koren = () => { const krpe = KRPE[pravilo]; if (!krpe) return GAME;
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'odpadli-')); fs.mkdirSync(path.join(d, 'js'));
  for (const e of fs.readdirSync(GAME)) if (e !== 'js' && e !== '.git' && e !== 'node_modules') fs.symlinkSync(path.join(GAME, e), path.join(d, e));
  for (const e of fs.readdirSync(path.join(GAME, 'js'))) if (e !== 'core.js') fs.symlinkSync(path.join(GAME, 'js', e), path.join(d, 'js', e));
  let s = fs.readFileSync(path.join(GAME, 'js', 'core.js'), 'utf8');
  for (const [a, b] of krpe) { if (s.split(a).length !== 2) throw new Error('krpa ne prime: ' + a); s = s.replace(a, b); }
  fs.writeFileSync(path.join(d, 'js', 'core.js'), s); return d; };
const save = (file, dataUrl) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(dataUrl.split(',')[1], 'base64')); };

const srv = await serve(koren());
const browser = await launch();
try {
  for (const id of ids) {
    const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', zoom: 1.2, damage: 2, weather: 'dry', carDet: 'high' }, { width: 960, height: 540 }, { seed: 7 });
    await page.evaluate(({ id }) => { const g = window.__game; g.S.car = Core.MODELS.findIndex(m => m.id === id); g.S.camera = 'chase'; }, { id });
    await startTrack(page, 'jezero');
    const res = await page.evaluate(async ({ vrste }) => {
      const g = window.__game, raf = () => new Promise(r => requestAnimationFrame(r)), R = g.race, P = R.player, M = P.m, hl = M.len / 2, hw = M.wid / 2, W = 1920;
      g.pause(); for (let k = 0; k < 12 && (R.state !== 'racing' || R.time < 5); k++) { g.sim(1, true); await raf(); }
      for (let k = 0; k < 8; k++) { g.resume(); await raf(); g.pause(); }
      const still = (sec) => { for (let i = 0; i < sec * 120; i++) { for (const c of R.cars) { c.vx = 0; c.vz = 0; c.w = 0; } P.inThr = 0; P.inBrk = 1; P.inSteer = 0; R.step(1 / 120); } };
      const settle = (n) => { for (let k = 0; k < n; k++) { still(1 / 60); Render.frame(1 / 60, 1, P, 'chase', {}); } };
      const at = (f, r, y) => { const ch = Math.cos(P.h), sh = Math.sin(P.h); return [P.x + ch * f - sh * r, (P.y || 0) + y, P.z + sh * f + ch * r]; };
      const shot = (cp, ct, fov) => { const hid = R.cars.filter(c => c !== P).map(c => Render.viewOf(c)).filter(v => v && v.grp.visible);
        for (const v of hid) v.grp.visible = false;
        Render.setShot({ px: cp[0], py: cp[1], pz: cp[2], tx: ct[0], ty: ct[1], tz: ct[2], fov: fov || 38, fogD: 90, near: 0.2 });
        const u = Render.snapshot(P, 'chase', W).toDataURL('image/png'); Render.setShot(null); for (const v of hid) v.grp.visible = true; return u; };
      const VIEW = {
        front: () => shot(at(hl + 3.2, -hw - 2.6, 1.9), at(0.15 * hl, 0, 0.6), 36),
        rear: () => shot(at(-hl - 3.2, -hw - 2.6, 1.9), at(-0.15 * hl, 0, 0.6), 36),
        side: () => shot(at(0.5, -hw - 4.6, 1.7), at(0, 0, 0.6), 36),
      };
      const NAME = { bumperF: 'sprednji odbijač', bumperR: 'zadnji odbijač', hood: 'pokrov motorja', trunk: 'pokrov prtljažnika', tailgate: 'zadnja vrata', cover: 'pokrov', fenderL: 'levi sprednji blatnik', fenderR: 'desni sprednji blatnik',
        quarterL: 'levi zadnji blatnik', quarterR: 'desni zadnji blatnik', doorL: 'leva vrata', doorR: 'desna vrata', mirrorL: 'levo ogledalo', mirrorR: 'desno ogledalo', wing: 'krilo', spoiler: 'spojler',
        headL: 'levi žaromet', headR: 'desni žaromet', tailL: 'leva zadnja luč', tailR: 'desna zadnja luč', plate: 'tablica', wiperFront: 'sprednji brisalec', wiperRear: 'zadnji brisalec', aerial: 'antena',
        wheelFL: 'kolo spredaj levo', wheelFR: 'kolo spredaj desno', wheelRL: 'kolo zadaj levo', wheelRR: 'kolo zadaj desno' };
      const lost = () => Object.keys(P.lost || {}).filter(k => P.lost[k]).map(k => NAME[k] || k);
      let sd = 20261214; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
      const ROWS = [
        ['udarci v nos', 'front', () => [hl, (rnd() * 2 - 1) * hw * 0.8]],
        ['udarci v zadek', 'rear', () => [-hl, (rnd() * 2 - 1) * hw * 0.8]],
        ['udarci v levi bok', 'side', () => [(rnd() * 1.6 - 0.8) * hl, -hw]],
        ['udarci naokrog (nos, zadek, oba boka)', 'front', () => { const q = Math.floor(rnd() * 4); return q === 0 ? [hl, (rnd() * 2 - 1) * hw * 0.8] : q === 1 ? [-hl, (rnd() * 2 - 1) * hw * 0.8] : [(rnd() * 1.6 - 0.8) * hl, q === 2 ? -hw : hw]; }],
      ];
      const LEV = [0.64, 0.72, 0.88], cells = [];
      for (const [label, view, where] of ROWS.filter((_, i) => vrste.includes(i))) {
        P.vx = 0; P.vz = 0; P.w = 0; still(0.3); R.repairCar(P); settle(120);
        const row = []; let n = 0;
        for (const lev of LEV) {
          while (P.dmg < lev && n < 600) { const [lx, lz] = where(); Core.applyDamage(P, 0.02, lx, lz); n++; settle(1); }
          settle(90); row.push({ dmg: P.dmg, n, lost: lost(), img: VIEW[view]() });
        }
        cells.push({ label, row });
      }
      const tw = 960, th = 540, hd = 34, ft = 56, c = document.createElement('canvas'); c.width = tw * 3; c.height = cells.length * (hd + th + ft); const x = c.getContext('2d'); x.fillStyle = '#0d1117'; x.fillRect(0, 0, c.width, c.height);
      const wrap = (t, x0, y0, w) => { const ws = t.split(' '); let l = '', y = y0; for (const wd of ws) { if (x.measureText(l + wd).width > w && l) { x.fillText(l, x0, y); l = ''; y += 22; } l += wd + ' '; } x.fillText(l, x0, y); };
      for (let r = 0; r < cells.length; r++) for (let q = 0; q < 3; q++) {
        const o = cells[r].row[q], y0 = r * (hd + th + ft), im = new Image(); await new Promise(z => { im.onload = z; im.src = o.img; }); x.drawImage(im, q * tw, y0 + hd, tw, th);
        x.fillStyle = o.dmg >= 0.7 ? '#ffd640' : '#e8eef4'; x.font = 'bold 21px sans-serif'; x.fillText(M.name + ' · ' + cells[r].label + ' · poškodbe ' + Math.round(o.dmg * 100) + ' %' + (o.dmg >= 0.7 ? ' (nad 70 %)' : ' (pod 70 %)'), q * tw + 8, y0 + 24);
        x.fillStyle = '#e8eef4'; x.font = '18px sans-serif'; wrap('Odpadlo: ' + (o.lost.length ? o.lost.join(', ') : 'nič'), q * tw + 8, y0 + hd + th + 22, tw - 16);
      }
      return { sheet: c.toDataURL('image/webp', 0.88), txt: cells.map(c2 => c2.label + ': ' + c2.row.map(o => Math.round(o.dmg * 100) + ' % (' + o.n + ' udarcev) [' + o.lost.join(', ') + ']').join(' | ')) };
    }, { vrste });
    save(path.join(OUT, id + '-odpadli-' + ime + '.webp'), res.sheet);
    console.log(id + '\n  ' + res.txt.join('\n  '), errors.length ? '\nNAPAKE: ' + errors.slice(0, 3).join(' ; ') : '');
    await page.close();
  }
} finally { await browser.close(); srv.close(); }
