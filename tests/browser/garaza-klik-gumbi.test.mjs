// @run 60 s
// @run with ^js/(garage3d|garage-klik|garage)\.js$|^css/garage\.css$
// Odprt motor na telefonu (360×640, 412×915, 640×360): vsak gumb ima vsaj 44 px visoko in široko površino za dotik, gumbi in
// vrstica s podatki se ne prekrivajo, barvnih krogov na tleh takrat ni; ko se havba zapre, so spet tam.
import { odpri } from './garaza-klik-pomoc.mjs';
const AVTI = (process.env.AVTI || 'lisica,miska').split(',');
const SIZES = (process.env.K_SIZES || '360x640,412x915,640x360').split(',').map(s => s.split('x').map(Number));
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('OK  ', m); };
// (vrstica MOCKUP na vrhu ni del garaže)
const meri = () => {
  const vid = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 1 && c.visibility !== 'hidden' && c.display !== 'none' ? r : null; }, ime = (e) => e.dataset.a || e.id || e.className;
  const na = (e, x, y) => { const t = document.elementFromPoint(x, y); return !!t && e.contains(t); };
  const B = [...document.querySelectorAll('#g-app button')].filter(e => !e.closest('.g-demo')).map(e => { const r = vid(e); if (!r) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2; if (!na(e, x, y)) return null;
    let u = 0, d = 0, l = 0, p = 0; while (u < 60 && na(e, x, y - u - 0.5)) u += 0.5; while (d < 60 && na(e, x, y + d + 0.5)) d += 0.5; while (l < 60 && na(e, x - l - 0.5, y)) l += 0.5; while (p < 60 && na(e, x + p + 0.5, y)) p += 0.5;
    const rob = e.closest('.gk-cip, .gk-vec'), q = rob && rob.getBoundingClientRect(), cel = !q || (r.left >= q.left - 1 && r.right <= q.right + 1); return { n: ime(e), r: [r.left, r.top, r.right, r.bottom], v: u + d, s: cel ? l + p : 99 }; }).filter(Boolean);
  const C = ['.gk-st', '.gk-nam', '.g-money'].flatMap(s => [...document.querySelectorAll('#g-app ' + s)]).map(e => { const r = vid(e); return r && !e.closest('button') && { n: ime(e), r: [r.left, r.top, r.right, r.bottom] }; }).filter(Boolean), V = B.concat(C), cez = [];
  for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) { const a = V[i].r, b = V[j].r; if (Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1) cez.push(V[i].n + ' / ' + V[j].n); }
  return { n: B.length, mali: B.filter(b => b.v < 43 || b.s < 43).map(b => b.n + ' ' + b.s + '×' + b.v), cez, krogi: Garage3D._dbg.wellsPx().map(q => Math.abs(q[2])).reduce((a, b) => Math.max(a, b), 0) };
};
for (const [w, h] of SIZES) {
  const o = await odpri({ w, h, dpr: 1, g: { money: 900000 } }), p = o.page;
  for (const id of AVTI) {
    await p.evaluate(async (id) => { await __take(id); await __adv(1, 0.1); }, id);
    const stanje = async (ime, motor) => { await p.evaluate(() => __adv(3, 0.1)); const m = await p.evaluate(meri), t = `${w}×${h} ${id}, ${ime}: `;
      ok(m.n > 3 && !m.mali.length, t + m.n + ' gumbov, vsi vsaj 44 px ' + m.mali.join(', ')); ok(!m.cez.length, t + 'nič se ne prekriva ' + m.cez.join(', ')); ok(motor ? m.krogi < 1 : m.krogi > 8, t + 'barvni krogi ' + m.krogi.toFixed(1) + ' px'); };
    const havba = await p.evaluate(() => { const P = GarageKlik.P, b = P.okvir(), L = []; for (let y = b[1] + 3; y < b[3]; y += 4) for (let x = b[0] + 3; x < b[2]; x += 4) { const q = P.partAt(x, y); if (q && q.el === 'motor' && q.part === 'hood') L.push([x, y]); } const c = L[L.length >> 1]; if (c) GarageKlik.M.tap(c[0], c[1]); return !!GarageKlik.M.st.mot; });
    ok(havba, `${w}×${h} ${id}: dotik havbe odpre motor`); await stanje('motor odprt', true);
    const N = await p.evaluate(() => { GarageKlik.M.meni(); return [...document.querySelectorAll('#g-klik [data-a^="del:"]')].map(b => b.dataset.a).filter(a => ['filter_zraka', 'turbo', 'cip'].includes(a.slice(4))); }); await stanje('meni motorja', true);
    if (N.length) { await p.evaluate(a => document.querySelector('#g-klik [data-a="' + a + '"]').click(), N[N.length - 1]); await stanje(N[N.length - 1], true); }
    await p.evaluate(async () => { for (let i = 0; i < 4 && GarageKlik.M.st.mot; i++) { GarageKlik.back(); await __adv(0.5, 0.1); } }); await stanje('havba zaprta', false);
  }
  await o.close();
}
console.log(bad ? bad + ' napak' : 'vse v redu'); process.exit(bad ? 1 : 0);
