// Slike razbitih šip (prošnja uporabnika 14. 12. 2026: »kako se šipa razbije, tako da je šipa res razbita in se vidi notri v avto«).
// Za vsak avto na Jezeru (dirka ustavljena): cele šipe, nato razbita leva stran (neposredni udarci v levi bok, mimo lestvice 100 udarcev, dokler jedro ne
// razbije leve šipe, c.winOut[2]) in nato še vetrobran (udarci v nos, c.winOut[0]). Pogledi: kamera za avtom (avto povečan v kotu), od blizu levi bok
// in od blizu spredaj levo. Slike 1920 px (dvojna gostota), list 3 × 3.
//   node tools/trki/sipe.mjs [avto,…] [--out mapa] [--ime pripona] [--x glass=1,body=1,…] [--det high|normal] [--pane 0|1|2|3]
//   --pane: način razbite šipe za avte iz kompleta (Render.setCrash pane). Brez stikala: kot v igri (1, odločitev uporabnika 14. 12. 2026: ob
//           razbitju poči cela šipa in izpade polovica, z nadaljnjimi udarci več). 0 stara pobeljena šipa, 2 takoj 75 %, 3 takoj brez stekla
//   --x: stikala »Razbijanje · nov način« (glass, body, paint, parts, drag, dust; privzeto vsa izklopljena kot v igri)
// V mapi (privzeto docs/slike/trki-100): <avto>-sipa-<pripona>.webp (list), <avto>-sipa-<pripona>-blizu.webp (levi bok od blizu, takoj ko se leva šipa
// razbije) in <avto>-sipa-<pripona>-koraki.webp (od blizu: pred udarcem / po udarcu, ki šipo razbije / po več udarcih).
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import { serve, launch, openGame, startTrack, ROOT as GAME } from '../../tests/browser/lib.mjs';

const REPO = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2), flag = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null; };
const OUT = path.resolve(REPO, flag('--out') || 'docs/slike/trki-100'), ime = flag('--ime') || 'izbrano', xs = flag('--x') || '', det = flag('--det') || 'high', paneF = flag('--pane'), pane = paneF == null ? 1 : +paneF, setPane = paneF != null;
const ids = (args[0] || 'kolibri,kaze').split(',');
const X = {}; for (const kv of xs.split(',')) { const [k, v] = kv.split('='); if (k) X['x' + k[0].toUpperCase() + k.slice(1)] = +v; }
const save = (file, dataUrl) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(dataUrl.split(',')[1], 'base64')); };

const srv = await serve(GAME);
const browser = await launch();
try {
  for (const id of ids) {
    const { page, errors } = await openGame(browser, srv.base + '/index.html', Object.assign({ quality: 'high', shadows: 1, camera: 'chase', zoom: 1.2, damage: 2, weather: 'dry', carDet: det }, X), { width: 960, height: 540 }, { seed: 7 });
    await page.evaluate(({ id }) => { const g = window.__game; g.S.car = Core.MODELS.findIndex(m => m.id === id); g.S.camera = 'chase'; }, { id });
    await startTrack(page, 'jezero');
    const res = await page.evaluate(async ({ pane, setPane }) => {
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
      const side = () => shot(at(-0.05 * hl, -hw - 2.6, 1.25), at(-0.05 * hl, 0, 0.85), 34);          // (the left flank, the cabin square on)
      const quarter = () => shot(at(hl + 1.5, -hw - 1.7, 1.45), at(0.1 * hl, 0, 0.8), 34);          // (front left: the windscreen and the left pane)
      const knocks = (k, lx, lz) => { let n = 0; while (!P.winOut[k] && n < 60) { Core.applyDamage(P, 0.05, lx(), lz()); n++; settle(1); } return n; };
      let sd = 20261214; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
      if (setPane) Render.setCrash({ body: +g.S.xBody, glass: +g.S.xGlass, paint: +g.S.xPaint, detail: g.S.carDet === 'high' ? 'full' : 'lite', parts: +g.S.xParts, drag: +g.S.xDrag, dust: +g.S.xDust, pane });
      P.vx = 0; P.vz = 0; P.w = 0; still(0.5); R.repairCar(P); settle(150);
      const out = [], take = (label) => out.push({ label: label + ' · poškodbe ' + Math.round(P.dmg * 100) + ' %', a: inset(), b: side(), c: quarter() });
      const nearShot = () => shot(at(-0.05 * hl, -hw - 1.5, 1.3), at(-0.05 * hl, 0, 0.9), 40), steps = [['pred udarcem', nearShot()]];
      take('cele šipe');
      const n1 = knocks(2, () => (rnd() * 0.8 - 0.3) * hl, () => -hw); settle(150); take('razbita leva šipa'); void n1;
      const near = nearShot(); steps.push(['po udarcu, ki razbije šipo · poškodbe ' + Math.round(P.dmg * 100) + ' %', near]);   // (od blizu takoj po razbitju: pred nadaljnjimi udarci, ki avto zažgejo)
      if (pane === 1) { let mid = 0; for (let n = 0; n < 12 && P.dz[2] < 0.42 + 0.31 && P.dmg < 0.9; n++) { Core.applyDamage(P, 0.05, (rnd() * 0.8 - 0.3) * hl, -hw); settle(1); if (!mid && P.dz[2] >= 0.42 + 0.15) { mid = 1; settle(60); steps.push(['po nadaljnjih udarcih (izpade 75 %) · poškodbe ' + Math.round(P.dmg * 100) + ' %', nearShot()]); } } settle(150); take('leva šipa po nadaljnjih udarcih v bok'); steps.push(['po več udarcih · poškodbe ' + Math.round(P.dmg * 100) + ' %', nearShot()]); }
      const n2 = knocks(0, () => hl, () => (rnd() * 2 - 1) * hw * 0.8); settle(150); if (P.dmg < 0.7) take('razbit še vetrobran'); void n2;   // (nad 70 % deli odpadajo in avto gori: ta vrstica ne kaže več šipe, zato jo izpustimo; možnost 1 po udarcih v bok)
      const tw = 960, th = 540, c = document.createElement('canvas'); c.width = tw * 3; c.height = out.length * (th + 28); const x = c.getContext('2d'); x.fillStyle = '#0d1117'; x.fillRect(0, 0, c.width, c.height);
      for (let r = 0; r < out.length; r++) { let q = 0; for (const src of [out[r].a, out[r].b, out[r].c]) { const im = new Image(); await new Promise(z => { im.onload = z; im.src = src; }); x.drawImage(im, q++ * tw, r * (th + 28) + 28, tw, th); }
        x.fillStyle = '#e8eef4'; x.font = 'bold 20px sans-serif'; x.fillText(M.name + ' · ' + out[r].label, 8, r * (th + 28) + 21); }
      const im = new Image(); await new Promise(z => { im.onload = z; im.src = near; }); const d = document.createElement('canvas'); d.width = im.width; d.height = im.height; d.getContext('2d').drawImage(im, 0, 0);
      const sw = 960, shh = 540, e = document.createElement('canvas'); e.width = sw * steps.length; e.height = shh + 30; const ex = e.getContext('2d'); ex.fillStyle = '#0d1117'; ex.fillRect(0, 0, e.width, e.height);
      for (let q = 0; q < steps.length; q++) { const si = new Image(); await new Promise(z => { si.onload = z; si.src = steps[q][1]; }); ex.drawImage(si, q * sw, 30, sw, shh); ex.fillStyle = '#e8eef4'; ex.font = 'bold 20px sans-serif'; ex.fillText((q + 1) + '. ' + M.name + ' · ' + steps[q][0], q * sw + 8, 22); }
      return { sheet: c.toDataURL('image/webp', 0.88), near: d.toDataURL('image/webp', 0.9), steps: e.toDataURL('image/webp', 0.92), labels: out.map(o => o.label), win: P.winOut.join(''), calls: Render.renderer ? Render.renderer.info.render.calls : null };
    }, { pane, setPane });
    save(path.join(OUT, id + '-sipa-' + ime + '.webp'), res.sheet); save(path.join(OUT, id + '-sipa-' + ime + '-blizu.webp'), res.near); save(path.join(OUT, id + '-sipa-' + ime + '-koraki.webp'), res.steps);
    console.log(id, ime, res.labels.join(' | '), 'winOut', res.win, errors.length ? 'NAPAKE: ' + errors.slice(0, 3).join(' ; ') : '');
    await page.close();
  }
} finally { await browser.close(); srv.close(); }
