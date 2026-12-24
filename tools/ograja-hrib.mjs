// Popis: kje ob progi stoji ograja tik pred bregom, ki se dviga (odločitev uporabnika 24. 12. 2026: »Tam kjer je hrib ni treba da je ograja saj
// avto zapelje v hrib. Tako naredi za vse progr«). Samo meri, ničesar ne spremeni. Svet proge sestavi igra v brskalniku; bere se, kar je narisano:
//   - ograja: ploskve vzdolž ceste (navpične, dolge vsaj 0,8 m), ki stojijo -0,6 do +1,3 m od črte ograje (T.bl / T.br) in segajo 0,35 m ali več nad
//     cesto; ploskve terena ne štejejo. Vrsta: polna (od tal; zid, beton, parapet), odbojna (visi nad tlemi), mreža (prosojna tekstura);
//   - breg: višina tal (groundH) 0,5 do 18 m za črto ograje, merjena od višine ceste ob črti.
//   node tools/ograja-hrib.mjs livorno,ella           izpis (JSON v --out <mapa>, sicer v začasno mapo)
//   node tools/ograja-hrib.mjs --del 1/4              vsaka četrta nezamrznjena proga (štirje deli vzporedno: --del 1/4 ... 4/4)
//   node tools/ograja-hrib.mjs --tabela <mapa>        iz shranjenih JSON sestavi tabelo (Markdown) na izhod
// Pravilo za »hrib« (HRIB; enako kot Chapman's Peak, tools/chapman-hribi.mjs, ki ga je uporabnik 11. 11. 2026 že dobil): tla za črto ograje so nad
// cesto vsaj 0,6 m pri 3 m, vsaj 1,5 m pri 6 m in vsaj 3 m nekje med 6 in 12 m ter do 18 m nikjer ne padejo pod cesto; v kosu vsaj 24 m, luknje do 8 m
// zapolnjene. Breg, ki se dvigne šele dlje (pri 12 m vsaj 3 m, prej ravna tla), gre med dvomljive. Isto brez zadnjega pogoja (za bregom prepad) gre med dvomljive. Premik trka (lim): kako daleč za črto bi avto prišel na hribu
// (def.hills): do višine 2 m nad cesto, največ 5 m.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { serve, launch, openGame, startTrack, REPO } from '../tests/browser/lib.mjs';

export const HRIB = { h3: 0.6, h6: 1.5, h12: 3, padec: -0.3, dolzina: 24, luknja: 8 };
const DL = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 15, 18];
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const OUT = path.resolve(arg('--out') || path.join(os.tmpdir(), 'ograja-hrib'));

export const nezamrznjene = () => fs.readdirSync(path.join(REPO, 'js', 'tracks')).filter(f => f.endsWith('.js') && !/\b(test|pending): true/.test(fs.readFileSync(path.join(REPO, 'js', 'tracks', f), 'utf8'))).map(f => f.slice(0, -3)).sort();

// v strani: po vzorcih in straneh ([0] levo, [1] desno) vrsta narisane ograje, njena višina in višine tal za njo
function probe(DL) {
  const T = window.__game.race.track, W = Render.world, N = T.N, gH = W.groundH, r3 = v => Math.round(v * 100) / 100;
  const roadY = (i, d) => T.surfaceY ? T.surfaceY(i, d) : null;
  const out = { n: N, ds: T.ds, startS: T.startS, len: T.raceLen, open: !!T.open, bk: [[], []], k: [[], []], top: [[], []], g: [[], []], off: [[], []], y: [[], []], most: [], bh: [], hills: !!T.hill };
  // višina ceste ob črti: tla tik pred črto ograje (kjer jih ni, os ceste)
  const X = (i, o) => [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o];
  for (const si of [0, 1]) for (let i = 0; i < N; i++) { const sg = si ? 1 : -1, bar = si ? T.br[i] : T.bl[i];
    const hy = T.hy ? T.hy[i] : T.py ? T.py[i] : T.y ? T.y[i] : null, y0 = hy != null ? hy : gH(...X(i, sg * (T.wAt ? T.wAt(i) : T.w) * 0.8));
    out.y[si].push(r3(y0)); out.off[si].push(r3(bar - (T.wAt ? T.wAt(i) : T.w)));
    out.g[si].push(DL.map(d => { const h = gH(...X(i, sg * (bar + d))); return h === h ? r3(h - y0) : null; }));
    out.bk[si].push(W.barKind ? W.barKind(i, sg) : null); out.k[si].push(0); out.top[si].push(0); }
  // mreža za najbližji vzorec
  const C = 8, M = new Map(); for (let i = 0; i < N; i++) { const k = Math.floor(T.px[i] / C) * 100003 + Math.floor(T.pz[i] / C); const a = M.get(k); if (a) a.push(i); else M.set(k, [i]); }
  let bm = 0; for (let i = 0; i < N; i++) bm = Math.max(bm, T.bl[i], T.br[i]); const RR = Math.min(5, Math.ceil((bm + 3) / C));
  const near = (x, z, y) => { let b = -1, bd = 1e9; const cx = Math.floor(x / C), cz = Math.floor(z / C);
    for (let a = -RR; a <= RR; a++) for (let c = -RR; c <= RR; c++) { const L = M.get((cx + a) * 100003 + cz + c); if (L) for (const i of L) { const d = (x - T.px[i]) ** 2 + (z - T.pz[i]) ** 2 + (Math.abs(out.y[0][i] - y) > 6 ? 1e4 : 0); if (d < bd) { bd = d; b = i; } } } return bd < 1e4 ? b : -1; };
  const V = new THREE.Vector3(), mI = new THREE.Matrix4(), mm = new THREE.Matrix4(), P = [0, 0, 0, 0, 0, 0, 0, 0, 0], names = {};
  const lo = [new Float32Array(N).fill(99), new Float32Array(N).fill(99)], hi = [new Float32Array(N), new Float32Array(N)], net = [new Uint8Array(N), new Uint8Array(N)], cov = [new Uint8Array(N), new Uint8Array(N)];
  const tri = (see, nm) => {
    const ux = P[3] - P[0], uy = P[4] - P[1], uz = P[5] - P[2], vx = P[6] - P[0], vy = P[7] - P[1], vz = P[8] - P[2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz); if (nl < 0.02 || Math.abs(ny) > 0.87 * nl) return; const pos = Math.abs(ny) > 0.5 * nl;
    const ln = Math.max(Math.hypot(ux, uz), Math.hypot(vx, vz), Math.hypot(P[6] - P[3], P[8] - P[5])); if (ln < 0.8 || ln > 60) return;
    const mx = (P[0] + P[3] + P[6]) / 3, mz = (P[2] + P[5] + P[8]) / 3, y1 = Math.min(P[1], P[4], P[7]), y2 = Math.max(P[1], P[4], P[7]);
    const i = near(mx, mz, y1); if (i < 0) return; const o = (mx - T.px[i]) * T.nx[i] + (mz - T.pz[i]) * T.nz[i], si = o > 0 ? 1 : 0, bar = si ? T.br[i] : T.bl[i], e = Math.abs(o) - bar;
    if (e < -0.6 || e > 1.3) return; if (Math.abs(nx * T.tx[i] + nz * T.tz[i]) > 0.35 * Math.hypot(nx, nz)) return;
    const y0 = out.y[si][i]; if (y2 - y0 < 0.35 || y1 - y0 > 1.6 || y2 - y0 > 9) return;
    if (pos && (y2 - y1 > 0.3 || Math.min(y1 - gH(mx, mz), y1 - y0) < 0.2)) return;   // (poševna ploskev: samo val odbojne ograje, nad tlemi)
    let gr = 0; for (let k = 0; k < 9; k += 3) if (Math.abs(gH(P[k], P[k + 2]) - P[k + 1]) < 0.06) gr++; if (gr === 3) return;
    const w = Math.max(0, Math.ceil(ln / 2 / T.ds)); names[nm] = (names[nm] || 0) + 1;
    for (let j = Math.max(0, i - w); j <= Math.min(N - 1, i + w); j++) { const yj = out.y[si][j]; cov[si][j] = 1; if (see) net[si][j] = 1; else { lo[si][j] = Math.min(lo[si][j], y1 - y0); hi[si][j] = Math.max(hi[si][j], y2 - y0); } if (see) hi[si][j] = Math.max(hi[si][j], y2 - y0); }
  };
  W.root.updateMatrixWorld(true);
  W.root.traverse(o => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return; const g = o.geometry, p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count;
    const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || (m.transparent && m.opacity < 0.3)) return; const see = !!(m.alphaTest > 0 || m.transparent || m.alphaMap), nm = (o.name || '-') + (see ? '*' : '');
    const K = o.isInstancedMesh ? o.count : 1; if (o.isInstancedMesh && K * n > 3e6) return;
    if (o.isInstancedMesh) { if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox; if (b.max.x - b.min.x < 0.8 && b.max.z - b.min.z < 0.8) return; }
    for (let c = 0; c < K; c++) { if (o.isInstancedMesh) { o.getMatrixAt(c, mI); mm.multiplyMatrices(o.matrixWorld, mI); const e = mm.elements, i = near(e[12], e[14], e[13]); if (i < 0) continue; } else mm.copy(o.matrixWorld);
      for (let t = 0; t + 2 < n; t += 3) { for (let k = 0; k < 3; k++) { V.fromBufferAttribute(p, ix ? ix.getX(t + k) : t + k).applyMatrix4(mm); P[3 * k] = V.x; P[3 * k + 1] = V.y; P[3 * k + 2] = V.z; } tri(see, nm); } } });
  for (const si of [0, 1]) for (let i = 0; i < N; i++) if (cov[si][i]) { out.k[si][i] = hi[si][i] < 0.35 ? 0 : lo[si][i] > 90 ? 3 : lo[si][i] < 0.12 ? 1 : 2; out.top[si][i] = r3(hi[si][i]); }   // (1 polna, 2 odbojna, 3 mreža)
  out.names = Object.entries(names).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const F = T.def; for (const [a, b] of F.bridges || []) if (typeof a === 'number') out.most.push([a, b]);
  if (T.stubs && T.gap) out.gap = [Array.from(T.gap[0] || []), Array.from(T.gap[1] || [])];
  return out;
}

async function meri(ids) {
  fs.mkdirSync(OUT, { recursive: true }); const srv = await serve(), br = await launch();
  try { for (const id of ids) { const t0 = Date.now();
    try { const { page, ctx } = await openGame(br, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase' }, { width: 160, height: 90 });
      await startTrack(page, id); const r = await page.evaluate(probe, DL); r.id = id; fs.writeFileSync(path.join(OUT, id + '.json'), JSON.stringify(r));
      const c = r.k.map(a => [0, 1, 2, 3].map(v => a.filter(x => x === v).length)); console.log(id, `${((Date.now() - t0) / 1000).toFixed(1)} s`, JSON.stringify({ n: r.n, ds: r.ds, k: c, names: r.names }));
      await ctx.close(); } catch (e) { console.log(id, 'NAPAKA', String(e.message).slice(0, 300)); } } } finally { await br.close(); srv.close && srv.close(); }
}
const del = arg('--del'), dano = process.argv[2];
if (del) { const [k, n] = del.split('/').map(Number); await meri(nezamrznjene().filter((_, i) => i % n === k - 1)); }
else if (dano && !dano.startsWith('--')) await meri(dano.split(','));

// mesta ene proge: kosi z ograjo pred hribom, s vrsto, peto, naklonom in premikom trka
const DIRK = new Set('aguascalientes batangas bikernieki buriram envalira kagerod kildare lombok lusail montreal nring pembrey quezaltepeque rbring riohondo sakhir sepang silkeborg sosnova spa tuzla zandvoort'.split(' '));
const J = Object.fromEntries(DL.map((d, j) => [d, j])), med = a => { a = a.slice().sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; };
export function mesta(r) {
  const L = [], ds = r.ds, od = r.open ? Math.round(r.startS / ds) : 0, konec = r.open ? Math.min(r.n - 1, Math.round((r.startS + r.len) / ds)) : r.n - 1;
  const most = i => { const m = i * ds - r.startS; return r.most.some(([a, b]) => m >= a - 3 && m <= b + 3); };
  const strog = v => v[J[3]] >= HRIB.h3 && v[J[6]] >= HRIB.h6 && Math.max(v[J[6]], v[J[8]], v[J[10]], v[J[12]]) >= HRIB.h12;
  // dva kroga: najprej hrib po pravilu, nato (samo zunaj teh mest) breg, ki se dvigne šele dlje: pri 12 m vsaj 3 m, vmes ravna tla
  for (const si of [0, 1]) { const g = r.g[si], vzet = new Uint8Array(r.n); for (const dlje of [false, true]) { const st = new Int8Array(r.n);
    for (let i = od; i <= konec; i++) { const v = g[i]; if (!r.k[si][i] || vzet[i] || most(i) || v[J[3]] == null || r.bk[si][i] === -1) continue;
      if (dlje ? !(v[J[12]] >= HRIB.h12) || v.some((h, j) => h != null && h < -0.6) : !strog(v)) continue;
      st[i] = !dlje && v.some((h, j) => DL[j] >= 3 && h != null && h < HRIB.padec) ? 2 : 1; }
    const gap = Math.round(HRIB.luknja / ds); for (let i = 1; i < r.n; i++) if (!st[i] && st[i - 1]) { let j = i; while (j < r.n && !st[j] && j - i <= gap) j++; if (j < r.n && st[j] && j - i <= gap) while (i < j) st[i] = st[i - 1], i++; }
    for (let i = 0; i < r.n; i++) if (st[i]) { let j = i; while (j + 1 < r.n && st[j + 1]) j++;
      if ((j - i + 1) * ds >= HRIB.dolzina) { vzet.fill(1, i, j + 1); const I = []; for (let k = i; k <= j; k++) if (r.k[si][k]) I.push(k);
        const c = [0, 0, 0, 0]; for (const k of I) c[r.bk[si][k] === 1 ? 1 : r.bk[si][k] === 0 && r.top[si][k] <= 1.6 ? 2 : r.k[si][k]]++;   // (vrsto pove svet proge, barKind: 0 jeklena, 1 beton ali kamen; nad 1,6 m je za jekleno še zid ali usek)
        const kind = c.indexOf(Math.max(...c)), pad = I.filter(k => st[k] === 2).length > I.length * 0.2;
        const peta = med(I.map(k => { const q = DL.findIndex((d, w) => g[k][w] >= 0.3); return q < 0 ? 18 : DL[q]; }));
        const lim = med(I.map(k => { const q = DL.findIndex((d, w) => g[k][w] >= 2); return Math.min(5, q < 0 ? 5 : DL[q]); }));
        const h3 = med(I.map(k => g[k][J[3]])), h6 = med(I.map(k => g[k][J[6]]));
        const vzrok = DIRK.has(r.id) ? 'dirkališče' : kind === 1 ? 'zid' : kind === 3 ? 'mreža' : pad ? 'za bregom prepad' : dlje ? 'breg šele dlje' : '';
        L.push({ id: r.id, od: Math.round(i * ds - r.startS), do: Math.round(j * ds - r.startS), si, kind, rob: med(I.map(k => r.off[si][k])), top: med(I.map(k => r.top[si][k])), peta, h3, h6, nak: Math.round((h6 - med(I.map(k => g[k][0]))) / 5.5 * 100), lim, vzrok }); }
      i = j; } } }
  return L.sort((a, b) => a.od - b.od || a.si - b.si);
}
if (process.argv.includes('--povzetek')) { const M = arg('--povzetek'); for (const f of fs.readdirSync(M)) { const r = JSON.parse(fs.readFileSync(path.join(M, f), 'utf8')), L = mesta(r), s = q => { const A = L.filter(q); return A.length + '/' + A.reduce((a, x) => a + x.do - x.od, 0) + 'm'; };
  console.log(r.id.padEnd(15), 'kandidati', s(x => !x.vzrok), 'zid', s(x => x.vzrok === 'zid'), 'dirk', s(x => x.vzrok === 'dirkališče'), 'mreža', s(x => x.vzrok === 'mreža'), 'prepad', s(x => x.vzrok === 'za bregom prepad'), 'dlje', s(x => x.vzrok === 'breg šele dlje'), r.hills ? 'def.hills' : ''); } }
if (process.argv.includes('--seznam')) console.log(nezamrznjene().join('\n'));

// tabela (Markdown): po progah kandidati, nato dvomljiva mesta (samo število in dolžina na progo in vzrok)
if (process.argv.includes('--tabela')) { const M = arg('--tabela'), VR = ['', 'polna', 'odbojna', 'mreža'], n1 = v => String(Math.round(v * 10) / 10).replace('.', ','), A = [], B = [];
  for (const f of fs.readdirSync(M).sort()) { const r = JSON.parse(fs.readFileSync(path.join(M, f), 'utf8')); for (const x of mesta(r)) (x.vzrok ? B : A).push(x); }
  console.log('| Proga | od–do (m) | stran | ograja | ograja od asfalta (m) | peta brega za ograjo (m) | breg pri 3 / 6 m (m) | naklon (%) | trk dlje (m) |\n|---|---|---|---|---|---|---|---|---|');
  for (const x of A) console.log(`| ${x.id} | ${x.od}–${x.do} | ${x.si ? 'desno' : 'levo'} | ${VR[x.kind]} | ${n1(x.rob)} | ${n1(x.peta)} | ${n1(x.h3)} / ${n1(x.h6)} | ${x.nak} | ${n1(x.lim)} |`);
  console.log('\n| Proga | vzrok | mest | skupaj (m) | od–do (m), stran |\n|---|---|---|---|---|');
  const G = new Map(); for (const x of B) { const k = x.id + '|' + x.vzrok; if (!G.has(k)) G.set(k, []); G.get(k).push(x); }
  for (const [k, L] of G) { const [id, v] = k.split('|'); console.log(`| ${id} | ${v} | ${L.length} | ${L.reduce((a, x) => a + x.do - x.od, 0)} | ${L.map(x => `${x.od}–${x.do} ${x.si ? 'D' : 'L'}`).join(', ')} |`); } }
