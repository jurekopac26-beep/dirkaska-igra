// Predmeti ob progi (P11): pregled ene ali več prog v brskalniku, brez vožnje.
// For every track named: the things Race.setProps took (by kind), the solid posts (Race.trdni), how many of them a car can reach
// (within the barrier line + 3 m), and for every thing drawn by the world itself (kulisa, b.kos) whether the renderer finds all of
// its vertices in the world's meshes (Render kosFind: each one is nudged, drawn once and put back). Exit 1 on a page error or a
// thing whose vertices are not all found.
//   node tools/trki/predmeti-pregled.mjs chapman pikes
//   node tools/trki/predmeti-pregled.mjs chapman --root ../osnova
//   node tools/trki/predmeti-pregled.mjs chapman --vse        every thing's place (metre from the start, metres from the road's middle)
import path from 'node:path';
import { REPO, serve, launch, openGame } from '../../tests/browser/lib.mjs';

const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const root = path.resolve(opt('root', REPO)), vse = A.includes('--vse');
const ids = A.filter((a, i) => a.indexOf('--') !== 0 && A[i - 1] !== '--root');
if (!ids.length) { console.error('usage: node tools/trki/predmeti-pregled.mjs <proga> [<proga> ...] [--root dir] [--vse]'); process.exit(1); }

function look(vse) {
  const g = window.__game, R = g.race, T = R.track, P = R.player;
  g.pause(); Render.resize();
  const at = (x, z) => { const q = T.query(x, z, -1, {}); return { m: Math.round(q.s - T.startS), d: +q.d.toFixed(1), bar: q.d > 0 ? T.br[q.i] : T.bl[q.i] }; };
  const vrste = {}, kul = [], mesta = {};
  for (const b of R.props || []) { const k = vrste[b.kind] || (vrste[b.kind] = { n: 0, kulis: 0, dosegljivih: 0, prosto: 0 }), a = at(b.x, b.z);
    k.n++; if (b.kos) { k.kulis++; kul.push(b); } if (b.out) k.prosto++; if (Math.abs(a.d) <= a.bar + 3) k.dosegljivih++;
    if (vse) (mesta[b.kind] || (mesta[b.kind] = [])).push([a.m, a.d]); }
  const ušli = []; for (const b of R.props || []) if (b.home) { const d = Math.hypot(b.x - b.home[0], b.y - b.home[1], b.z - b.home[2]); if (d > 0.05) { const a = at(b.home[0], b.home[2]); ušli.push({ kind: b.kind, m: a.m, d: a.d, premik: +d.toFixed(2), dy: +(b.y - b.home[1]).toFixed(2) }); } }   // (stvar, ki se je premaknila, ne da bi se je kdo dotaknil: tla pod njo niso tam, kjer je narisana)
  let trdnih = 0, trdDoseg = 0; const trd = [];
  if (R.trdni) { const seen = new Set(); for (const l of R.trdni.values()) for (const q of l) if (!seen.has(q)) { seen.add(q); if (q.b) continue; trdnih++; const a = at(q.x, q.z); if (Math.abs(a.d) <= a.bar + 3) trdDoseg++; if (vse) trd.push([a.m, a.d, +q.mid.toFixed(2)]); } }
  // every kulisa nudged, drawn once (the renderer looks its vertices up), then all put back
  const y0 = kul.map(b => b.y); kul.forEach(b => { b.y += 1e-3; });
  Render.frame(1 / 120, 1, P, 'chase', {});
  let delni = 0; const slabi = [], kos = {}, veliki = [], KV = TRKI_PREDMETI.vrste(() => [], () => []);
  kul.forEach((b, i) => {
    if (b.kos.inst) { const k = kos[b.kind + '*'] || (kos[b.kind + '*'] = { kosov: 0, oglisc: 0, najdenih: 0 }), n = (b.kosR || []).length; k.kosov++; k.oglisc++; k.najdenih += n ? 1 : 0;   // (drevo v primerkih: najden mora biti vsaj en primerek na njegovem mestu)
      if (!n) { const a = at(b.x, b.z); slabi.push({ kind: b.kind, m: a.m, d: a.d, najdenih: 0, od: 1 }); } b.y = y0[i]; return; }
    const od = b.kos.length / 3, n = (b.kosR || []).reduce((s, r) => s + r.I.length, 0), k = kos[b.kind] || (kos[b.kind] = { kosov: 0, oglisc: 0, najdenih: 0 });
    k.kosov++; k.oglisc += od; k.najdenih += n; if (n > od) k.vec = (k.vec || 0) + 1;   // (sovpadajoča oglišča sosednjega ali dvojnega izrisa: premaknejo se skupaj, ni napaka)
    { let r = 0; for (let j = 0; j < b.kos.length; j += 3) r = Math.max(r, Math.hypot(b.kos[j] - b.x, b.kos[j + 2] - b.z)); const rb = (KV[b.kind] || {}).rb || 1, rh = (KV[b.kind] || {}).rh || 0.3;   // (narisan kos precej večji ali manjši od vrste v tabeli: napačna vrsta)
      if (r > rb * 1.6 + 0.4 || r < rh * 0.2) { const a = at(b.x, b.z); veliki.push({ kind: b.kind, m: a.m, d: a.d, r: +r.toFixed(2), rb }); } }
    { const U = new Set(), V = new Set(), F = new Float32Array(b.kos); for (let j = 0; j < F.length; j += 3) U.add(F[j] + ',' + F[j + 1] + ',' + F[j + 2]);   // (svet z indeksiranimi ploskvami ima manj oglišč, kot jih je bilo zgrajenih: šteje, ali je najdeno vsako zgrajeno mesto)
      for (const r of b.kosR || []) for (let j = 0; j < r.P0.length; j += 3) V.add(r.P0[j] + ',' + r.P0[j + 1] + ',' + r.P0[j + 2]);
      if (V.size < U.size * 0.85) { const a = at(b.x, b.z); slabi.push({ kind: b.kind, m: a.m, d: a.d, najdenih: V.size, od: U.size }); } else if (V.size < U.size) delni++; } b.y = y0[i]; });   // (delni: svet zvari oglišča sosednjih kosov, npr. trak ob skupnem količku; tam ostane pripet)
  Render.frame(1 / 120, 1, P, 'chase', {});
  return { proga: T.def && T.def.id, dolzina: Math.round(T.len), sirina: +(2 * T.w).toFixed(1), predmetov: (R.props || []).length, vrste, trdnih, trdnih_dosegljivih: trdDoseg, kulise: kos, slabi: slabi.slice(0, 30), slabih: slabi.length, delnih: delni, neskladni: veliki.slice(0, 12), neskladnih: veliki.length, premaknjeni: ušli.slice(0, 12), premaknjenih: ušli.length, mesta: vse ? mesta : undefined, trdna_mesta: vse ? trd : undefined, tla: !!R.propTla };
}

const srv = await serve(root), browser = await launch(); let bad = 0;
try {
  for (const id of ids) {
    const set = { quality: 'high', shadows: 1, camera: 'chase', weather: 'dry', tod: 'day', season: 'summer', damage: 1, crV: 5 };
    const q = new URLSearchParams({ proga: id, t: '0.5', tekmeci: '1', vreme: 'suho' });
    const { page, errors } = await openGame(browser, srv.base + '/index.html?' + q, set, { width: 640, height: 360 }, { seed: 11 });
    await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
    const r = await page.evaluate(look, vse);
    r.napake = errors.slice(0, 5);
    console.log(JSON.stringify(r));
    if (r.slabih || errors.length) bad++;
    await page.close();
  }
} finally { await browser.close(); await srv.close(); }
process.exit(bad ? 1 : 0);
