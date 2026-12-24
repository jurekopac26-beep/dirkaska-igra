// Šipe: slike za avtom (#2098 K103, K134). Za vsako vozilo ena slika s štirimi sličicami s kamere za avtom (avto povečan v vogalu):
// cel, po 1., po 2. in po zadnjem večjem trku (toliko večjih trkov, kolikor šip ima: js/core.js PANE, opis vozila `sipe`). Prvi trk v
// zadek, drugi v levi zadnji bok (to se s kamere za avtom vidi), naslednji okrog avta. Zraven izpiše, katere šipe so počile po vrsti,
// škodo po zadnjem trku in odpadle dele.
//   node tools/trki/sipe-slike.mjs tiger ris …            (slike v test-results/sipe/<id>.jpg)
//   GAME_ROOT=/pot/do/druge/kopije node tools/trki/sipe-slike.mjs --out test-results/sipe-prej tiger …     (ista slika z drugo kopijo igre: prej / potem)
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, openGame, startTrack, REPO } from '../../tests/browser/lib.mjs';

const args = process.argv.slice(2), oi = args.indexOf('--out'), OUT = path.resolve(REPO, oi >= 0 ? args.splice(oi, 2)[1] : 'test-results/sipe'), ids = args;
if (!ids.length) { console.log('usage: node tools/trki/sipe-slike.mjs [--out <dir>] <id …>'); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });
const srv = await serve(), browser = await launch();
const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, camera: 'chase', zoom: 1.2, damage: 2, weather: 'dry' }, { width: 960, height: 540 }, { seed: 11 });
for (const id of ids) {
  await page.evaluate((id) => { const g = window.__game; g.S.car = Core.MODELS.findIndex(m => m.id === id); g.S.camera = 'chase'; }, id);
  await startTrack(page, 'jezero');
  const r = await page.evaluate(async () => {
    const g = window.__game, raf = () => new Promise(r => requestAnimationFrame(r)), P = g.race.player, R = g.race;
    g.pause(); for (let k = 0; k < 12 && (R.state !== 'racing' || R.time < 5); k++) { g.sim(1, true); await raf(); }
    for (let k = 0; k < 8; k++) { g.resume(); await raf(); g.pause(); }
    const still = (sec) => { for (let i = 0; i < sec * 120; i++) { for (const c of R.cars) { c.vx = 0; c.vz = 0; c.w = 0; } P.inThr = 0; P.inBrk = 1; P.inSteer = 0; R.step(1 / 120); } };
    const draw = (n) => { for (let k = 0; k < n; k++) { still(1 / 60); Render.frame(1 / 60, 1, P, 'chase', {}); } };
    const snap = () => { const c = Render.snapshot(P, 'chase', 960), p = new THREE.Vector3(P.x, (P.y || 0) + 0.6, P.z).project(Render.camera), cx = (p.x * 0.5 + 0.5) * c.width, cy = (0.5 - p.y * 0.5) * c.height, w = c.width * 0.16, h = w * 9 / 16;
      const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const x = o.getContext('2d'); x.drawImage(c, 0, 0);
      x.drawImage(c, cx - w / 2, cy - h / 2, w, h, c.width - w * 3 - 6, 6, w * 3, h * 3); x.strokeStyle = '#ffd640'; x.lineWidth = 2; x.strokeRect(c.width - w * 3 - 6, 6, w * 3, h * 3); return o; };
    const PL = Core.panesOf ? Core.panesOf(P.m) : [{ id: 'W' }, { id: 'R' }, { id: 'L' }, { id: 'D' }], N = PL.length, big = ((Core.PANE && Core.PANE.big) || 3) + 0.2;
    const outs = () => P.pane ? PL.filter((q, i) => P.pane.out[i]).map(q => q.id) : P.winOut.map((v, i) => v ? 'WRLD'[i] : '').filter(Boolean);
    const SP = [[-1, 0], [-0.6, -1], [-0.6, 1], [0.2, -1], [0.2, 1], [1, 0]], knock = (k) => { const [u, w] = SP[k % SP.length]; Core.applyDamage(P, big / Core.hitsOf(P.m) / (P.m.dmgK || 1), u * P.m.len / 2, w * P.m.wid / 2); };
    P.vx = 0; P.vz = 0; P.w = 0; still(0.5); draw(20);
    const T = [], seq = []; T.push([snap(), 'cel']);
    let k = 0, o0 = outs();
    const step = (label) => { knock(k++); const o1 = outs(); seq.push(o1.filter(q => o0.indexOf(q) < 0).join('+') || '-'); o0 = o1; if (label) { draw(40); T.push([snap(), label + ': ' + o1.join(' ')]); } };
    step('1. trk'); step('2. trk'); while (k < N - 1) step(null); if (k < N) step('zadnji (' + N + '.) trk'); else { draw(10); T.push([snap(), 'zadnji trk = ' + N + '.']); }
    const W = T[0][0].width, H = T[0][0].height, S = document.createElement('canvas'); S.width = W * 2; S.height = H * 2; const x = S.getContext('2d');
    T.slice(0, 4).forEach(([c, label], i) => { const X = (i % 2) * W, Y = Math.floor(i / 2) * H; x.drawImage(c, X, Y); x.fillStyle = 'rgba(0,0,0,0.6)'; x.fillRect(X, Y + H - 34, W, 34); x.fillStyle = '#fff'; x.font = '22px sans-serif'; x.fillText(P.m.name + ' · ' + label, X + 10, Y + H - 10); });
    return { png: S.toDataURL('image/jpeg', 0.85), n: N, seq, out: outs().length, dmg: +P.dmg.toFixed(3), lost: Object.keys(P.lost), wreck: !!(P.wreck && P.wreck.done) };
  });
  fs.writeFileSync(path.join(OUT, id + '.jpg'), Buffer.from(r.png.split(',')[1], 'base64'));
  console.log(`${id}: ${r.n} šip, po vrsti ${r.seq.join(' ')}; razbitih ${r.out}/${r.n}, škoda ${(r.dmg * 100).toFixed(0)} %, odpadlo [${r.lost.join(' ')}]`);
}
await browser.close(); process.exit(0);
