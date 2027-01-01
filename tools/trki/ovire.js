// Trki (Realistična, 25. 12. 2026): okrogle trdne stvari ob cesti (debla dreves, stebri lokov; Ghoufi tudi parkirana vozila, betonski bloki in skale), ki so narisane in v dosegu avta, jedro pa jih ni
// poznalo: avto je šel skoznje. Orodje postavi svet proge v Node (tests/lib/svet.js) in lege zapiše v js/data/ovire.js (bere jih Core Track.ovr).
//   node tools/trki/ovire.js --zapisi        vse proge s seznama PROGE izmerjene, datoteka zapisana na novo
//   node tools/trki/ovire.js --preveri       datoteka proti svetu (izhod 1 ob razliki); z id: samo te proge (node tools/trki/ovire.js killar --preveri)
//   node tools/trki/ovire.js killar          samo izpis (vsaka stvar: meter, odmik, polmer, višina), datoteke ne spremeni
// Debla so po STOPNJI GRAFIKE: svet jih na SREDNJI in NIZKI (in v kakovosti »retro«, gostota 0,8) posadi drugam kot na VISOKI (drugačen nabor ploščic
// tal premakne zaporedje naključnih števil). Zato ima proga po en seznam za vsako stopnjo (0, 1, 2, z »r« za retro), kar je na vseh enako, je v o.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..'), FILE = path.join(ROOT, 'js', 'data', 'ovire.js');
const { loadCore } = require(path.join(ROOT, 'tests/lib/core.js')), { buildWorld } = require(path.join(ROOT, 'tests/lib/svet.js'));
const PROGE = ['ghoufi', 'katu', 'killar', 'tapini'];   // (kjer je pregled vseh prog 25. 12. 2026 našel narisane trdne stvari v dosegu avta; zamrznjenih ni)
const OD_ASFALTA = 0.5, CEZ = 5, MIN_V = 2.5;   // m: bliže asfaltu je napaka sveta (izpuščeno); toliko čez doseg še pride nos avta v 0,3 s do vrnitve na cesto; nižje palice in table niso trdne
// Proge brez nevidne ograje (def.unfenced), kjer so v dosegu avta tudi parkirana vozila, betonski bloki in skale (31. 12. 2026, K1707): vsako telo je
// vrsta krogov po svoji dolžini. Vozila in bloki so prebrani iz klicev parkedCar in box ob gradnji sveta (mere so mere narisanega), skale iz mreže »kamni«:
// samo tiste, ki so nad tlemi vsaj MIN_SKALA (nižje pridejo pod odbijač)
const TELESA = ['ghoufi'], MIN_SKALA = 0.5, BLOK_V = 0.66, BLOK_S = 0.62;
const STOPNJE = [['2', 1, 2], ['1', 1, 1], ['0', 1, 0], ['2r', 0.8, 2], ['1r', 0.8, 1], ['0r', 0.8, 0]];

function meri(C, id, gostota, stopnja) {   // -> [{ x, z, r, v (višina), s, d, vrsta }], izpusceno [{...}]
  const say = console.log, warn = console.warn; console.log = console.warn = () => {}; let W;
  const vozila = [], bloki = [], pred = !TELESA.includes(id) ? undefined : (ctx) => { const A = ctx.World.api, pc = A.parkedCar, bx = A.box;
    A.parkedCar = (g, x, y, z, rot, col, kind, lite) => { let l = 0, w = 0; const c = Math.cos(rot), s = Math.sin(rot), mera = n => (...a) => { for (let k = 0; k < n; k++) { const dx = a[k][0] - x, dz = a[k][2] - z; l = Math.max(l, Math.abs(dx * c + dz * s)); w = Math.max(w, Math.abs(dz * c - dx * s)); } };
      pc(g, x, y, z, rot, col, kind, lite); pc({ quadO: mera(4), triO: mera(3) }, x, y, z, rot, col, kind, lite); vozila.push({ x, z, rot, l: l * 2, w: w * 2, v: 1.4, vrsta: 'vozilo' }); };
    A.box = (g, x, y, z, a, h, b, rot, ...r) => { if (Math.abs(h - BLOK_V) < 1e-6 && Math.abs(b - BLOK_S) < 1e-6) bloki.push({ x, z, rot, l: a, w: b, v: h, vrsta: 'blok' }); return bx(g, x, y, z, a, h, b, rot, ...r); }; };
  try { W = buildWorld(C, id, { density: gostota, tier: stopnja, pred }); } finally { console.log = say; console.warn = warn; }
  const { T, scene, THREE, out } = W, q = {}, CELL = 8, hash = new Set(), key = (x, z) => Math.floor(x / CELL) + ',' + Math.floor(z / CELL);
  for (let i = 0; i < T.N; i += 2) { const R = Math.max(T.bl[i], T.br[i], T.unf ? T.w + T.unf[0] : 0) + CEZ + CELL, n = Math.ceil(R / CELL); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) hash.add(key(T.px[i] + a * CELL, T.pz[i] + b * CELL)); }
  // ali jo avto doseže: pred ograjo; brez ograje (unfenced) do meje vrnitve na cesto, a ne za skalno steno in ne čez rob prepada
  const doseg = (x, z, vse) => { T.query(x, z, -1, q); if (!(q.i >= 0) || q.k >= 0) return null; const s = q.s - T.startS, L = T.open ? T.finishS - T.startS : T.len; if (!vse && T.open && (s < -40 || s > L + 40)) return null;
    const sd = q.d > 0 ? 1 : 0, bar = sd ? q.br : q.bl, rock = T.unf && T.rock ? T.rock[sd][q.i] : 0; let lim = T.unf ? T.w + T.unf[0] + CEZ : bar; if (rock > 0) lim = Math.min(lim, rock); if (T.unf && T.fallAt && T.fallAt[sd][q.i]) lim = Math.min(lim, bar);
    return Math.abs(q.d) < lim ? { s, d: q.d, i: q.i } : null; };
  const L = [], izp = [], v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], m4 = new THREE.Matrix4(), mm = new THREE.Matrix4();
  const daj = (e) => { const g = doseg(e.x, e.z); if (!g) return; e.s = g.s; e.d = g.d; if (Math.abs(g.d) - e.r < T.w + OD_ASFALTA) { izp.push(e); return; } if (!L.some(o => Math.hypot(o.x - e.x, o.z - e.z) < 0.4)) L.push(e); };
  // prerez trikotnika z vodoravno ravnino y: točke na robovih
  const prerez = (y, F) => { for (let a = 0; a < 3; a++) { const A = v[a], B = v[(a + 1) % 3]; if ((A.y - y) * (B.y - y) < 0) { const f = (y - A.y) / (B.y - A.y); F(A.x + (B.x - A.x) * f, A.z + (B.z - A.z) * f); } } };
  // 1. debla: primerki dreves (InstancedMesh), visoki vsaj 3 m; polmer iz prereza 0,6 m nad tlemi, smreka brez narisanega debla (krošnja do tal) dobi 0,012 višine
  scene.traverse(o => { if (!o.isInstancedMesh || o.visible === false || o.name === 'crowd') return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const B = g.boundingBox, gh = B.max.y - B.min.y, gw = Math.max(B.max.x - B.min.x, B.max.z - B.min.z), P = g.attributes.position, I = g.index, n = I ? I.count : P.count;
    for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, mm); m4.multiplyMatrices(o.matrixWorld, mm); const e = m4.elements, sy = Math.hypot(e[4], e[5], e[6]), sx = Math.hypot(e[0], e[1], e[2]); if (!(sy * gh >= 3) || sx * gw > 1.6 * sy * gh || !hash.has(key(e[12], e[14]))) continue;
      const h = sy * gh, y = 0.6 / sy; let S = 0, c = 0; for (let t = 0; t + 2 < n; t += 3) { for (let a = 0; a < 3; a++) v[a].fromBufferAttribute(P, I ? I.getX(t + a) : t + a); prerez(y, (x, z) => { const r = Math.hypot(x, z) * sx; if (r < 0.05 * h) S += r, c++; }); }
      daj({ x: e[12], z: e[14], r: Math.max(0.12, Math.min(0.45, c >= 3 ? S / c : 0.012 * h)), v: h, vrsta: 'drevo' }); } });
  // 2. stebri: ozki navpični kosi zlitih mrež (škatle, valji) skozi 0,6 in 1,6 m nad cesto; predmeti s svojo fiziko (out.props) in table ob zaviranju ne.
  // Predmet, ki pozna svoja narisana oglišča (kos), izloči samo te, ne stebra poleg sebe (drog zastave ob količku s trakom); drugi vse, kar je do 1,6 m od njih
  const VP = (out.props || []).filter(p => p && Number.isFinite(p.x) && Number.isFinite(p.z)), PR = VP.filter(p => !p.kos && p.kind !== 'trdno'), svoja = new Set(), kosi = new Map();
  const oglisce = (x, y, z) => Math.fround(x) + ',' + Math.fround(y) + ',' + Math.fround(z); for (const p of VP) for (let i = 0; p.kos && i + 2 < p.kos.length; i += 3) svoja.add(oglisce(p.kos[i], p.kos[i + 1], p.kos[i + 2]));
  // noge napihljivega loka na cilju (js/world-table.js): cev je iz kratkih kosov in debelejša od stebra (polmer do 0,95 m), zato mere da lok sam in njegova mreža med stebre ne šteje
  const loki = ((out.table || {}).fr || []).filter(f => f.look === 'arch' && f.mesh), cevi = new Set(loki.map(f => f.mesh));
  for (const f of loki) for (const a of [f.aL, f.aR]) { const F = f.p.F; daj({ x: F.x + F.nx * a, z: F.z + F.nz * a, r: f.r, v: new THREE.Box3().setFromObject(f.mesh).max.y - F.y, vrsta: 'steber' }); }
  scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.visible === false || cevi.has(o) || !o.geometry || !o.geometry.attributes.position || /brakeBoards|life|crowd/.test(o.name || '')) return; const g = o.geometry, P = g.attributes.position, I = g.index, n = I ? I.count : P.count; m4.copy(o.matrixWorld);
    for (let t = 0; t + 2 < n; t += 3) { v[0].fromBufferAttribute(P, I ? I.getX(t) : t).applyMatrix4(m4); if (!hash.has(key(v[0].x, v[0].z))) continue; for (let a = 1; a < 3; a++) v[a].fromBufferAttribute(P, I ? I.getX(t + a) : t + a).applyMatrix4(m4);
      const y0 = Math.min(v[0].y, v[1].y, v[2].y), y1 = Math.max(v[0].y, v[1].y, v[2].y), x0 = Math.min(v[0].x, v[1].x, v[2].x), x1 = Math.max(v[0].x, v[1].x, v[2].x), z0 = Math.min(v[0].z, v[1].z, v[2].z), z1 = Math.max(v[0].z, v[1].z, v[2].z); if (y1 - y0 < 1.5 || x1 - x0 > 0.95 || z1 - z0 > 0.95) continue; if (svoja.size && v.every(p => svoja.has(oglisce(p.x, p.y, p.z)))) continue;
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, G = doseg(cx, cz); if (!G) continue; const Y = T.hy[G.i]; if (y0 > Y + 0.8 || y1 < Y + MIN_V || y0 < Y - 3) continue;
      let K = null; for (const kk of kosi.values()) if (Math.hypot(kk.x - cx, kk.z - cz) < 0.75) { K = kk; break; } if (!K) kosi.set(kosi.size, K = { x: cx, z: cz, t: [], v: 0, n: 0 }); K.n++; K.v = Math.max(K.v, y1 - Y); prerez(Y + 0.6, (x, z) => K.t.push([x, z])); } });
  for (const K of kosi.values()) { if (K.n < 4 || K.t.length < 6 || PR.some(p => Math.hypot(p.x - K.x, p.z - K.z) < 1.6)) continue; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of K.t) x0 = Math.min(x0, x), x1 = Math.max(x1, x), z0 = Math.min(z0, z), z1 = Math.max(z1, z);
    const x = (x0 + x1) / 2, z = (z0 + z1) / 2, r = K.t.reduce((a, p) => a + Math.hypot(p[0] - x, p[1] - z), 0) / K.t.length; if (r > 0.6) continue; daj({ x, z, r: Math.max(0.05, r), v: K.v, vrsta: 'steber' }); }
  // 3. telesa: krogi s polmerom pol širine, tako blizu, da je bok raven na 4 cm (barvni blok iz več kosov je prej spet en blok), tudi pred startom in v izteku; telo je zapisano celo ali nič
  for (let k = 0; k + 1 < bloki.length;) { const a = bloki[k], b = bloki[k + 1]; if (a.rot === b.rot && Math.abs(Math.hypot(a.x - b.x, a.z - b.z) - (a.l + b.l) / 2) < 0.01) { const l = a.l + b.l, f = b.l / l; a.x += (b.x - a.x) * f; a.z += (b.z - a.z) * f; a.l = l; bloki.splice(k + 1, 1); } else k++; }
  for (const e of vozila.concat(bloki)) { const R = e.w / 2, a = Math.max(0, e.l / 2 - R), m = a > 0 ? Math.ceil(a / Math.sqrt(R * R - (R - 0.04) ** 2)) : 0, K = [];
    for (let k = 0; k <= m; k++) { const u = m ? -a + 2 * a * k / m : 0, x = e.x + Math.cos(e.rot) * u, z = e.z + Math.sin(e.rot) * u, g = doseg(x, z, true); K.push({ x, z, r: R, v: e.v, vrsta: e.vrsta, g }); }
    if (!K.some(k => k.g)) continue; for (const k of K) { T.query(k.x, k.z, -1, q); k.s = q.s - T.startS; k.d = q.d; delete k.g; }
    if (K.some(k => Math.abs(k.d) - k.r < T.w + OD_ASFALTA)) izp.push(K[0]); else L.push(...K); }
  if (TELESA.includes(id)) scene.traverse(o => { if (o.name !== 'kamni' || !o.isMesh) return; const P = o.geometry.attributes.position, st = new Map(), gl = k => { while (st.get(k) !== k) k = st.get(k); return k; }, G = new Map();   // (skala = trikotniki s skupnimi oglišči)
    for (let i = 0; i + 2 < P.count; i += 3) { const k = [0, 1, 2].map(a => [P.getX(i + a), P.getY(i + a), P.getZ(i + a)].map(n => n.toFixed(3)).join()); for (const a of k) if (!st.has(a)) st.set(a, a); st.set(gl(k[1]), gl(k[0])); st.set(gl(k[2]), gl(k[0])); }
    for (const k of st.keys()) { const g = gl(k); if (!G.has(g)) G.set(g, []); G.get(g).push(k.split(',').map(Number)); }
    for (const V of G.values()) { const x = V.reduce((a, p) => a + p[0], 0) / V.length, z = V.reduce((a, p) => a + p[2], 0) / V.length; if (!doseg(x, z, true)) continue;
      const tla = W.ctx.World.api.vrGround(x, z), v = Math.max(...V.map(p => p[1])) - tla; if (v < MIN_SKALA) continue;
      const B = V.filter(p => p[1] < tla + v * 0.6), r = Math.min(1, B.reduce((a, p) => a + Math.hypot(p[0] - x, p[2] - z), 0) / B.length); T.query(x, z, -1, q); const e = { x, z, r, v, vrsta: 'skala', s: q.s - T.startS, d: q.d };
      if (Math.abs(e.d) - r < T.w + OD_ASFALTA) izp.push(e); else if (!L.some(o => o.vrsta === 'skala' && Math.hypot(o.x - x, o.z - z) < 0.2)) L.push(e); } });
  L.sort((a, b) => a.s - b.s || a.x - b.x || a.z - b.z); return { n: T.N, L, izp };
}
const cm = e => [Math.round(e.x * 100), Math.round(e.z * 100), Math.round(e.r * 100)], isto = (a, b) => a.length === b.length && a.every((e, k) => e.join() === b[k].join());
function vnos(C, id, izpis) {
  const M = STOPNJE.map(([k, g, s]) => [k, meri(C, id, g, s)]), n = M[0][1].n, vsi = M[0][1].L.map(cm).filter(e => M.every(([, m]) => m.L.some(o => cm(o).join() === e.join()))), je = new Set(vsi.map(e => e.join())), d = {};
  for (const [k, m] of M) { const o = m.L.map(cm).filter(e => !je.has(e.join())); if (o.length) d[k] = o; }
  if (izpis) { console.log(`${id}: na vseh stopnjah ${vsi.length} | po stopnjah ${M.map(([k, m]) => k + ': ' + (m.L.length - vsi.length)).join(', ')}`); const m = M[0][1];
    for (const [ime, l] of [['zapisano', m.L.filter(e => izpis > 1 || e.vrsta !== 'drevo')], ['izpuščeno, na asfaltu ali manj kot 0,5 m od njega', m.izp]]) for (const e of l) console.log(`   ${ime}: ${e.vrsta} ${e.s.toFixed(1)} m, odmik ${e.d.toFixed(2)}, polmer ${e.r.toFixed(2)}, višina ${e.v.toFixed(1)}`); }
  return Object.assign({ n, o: vsi }, Object.keys(d).length ? { d } : {});
}
const vrsta = l => '[' + l.map(e => '[' + e.join(',') + ']').join(',') + ']';
const besedilo = proge => `/* Trki (Realistična): okrogle trdne stvari ob cesti, debla dreves, stebri lokov, na progi brez nevidne ograje tudi vozila, bloki in skale, ki so narisane in jih avto doseže (brez njih je šel skoznje).
   USTVARJENA DATOTEKA: node tools/trki/ovire.js --zapisi (ne popravljaj je na roke; po spremembi sveta teh prog znova, primerjava s svetom: --preveri).
   proge: <id>: { n: število vzorcev proge ob meritvi (Track.N; drugačen N = vnos ne velja), o: na vsaki stopnji grafike, d: po stopnji
     (0 NIZKA, 1 SREDNJA, 2 VISOKA, »r« = kakovost retro: svet drevesa na vsaki posadi drugam) }; vsaka stvar [x, z, polmer] v cm.
   Kar stoji na asfaltu ali manj kot 0,5 m od njega, ni zapisano (napaka sveta). Proga brez vnosa (tudi vsaka zamrznjena): nič novega v fiziki.
   Bere Core Track.ovire(stopnja), trk samo v načinu trkov »Realistična«; vožnja brez dotika se ne spreminja (tests/drevo-trk.test.js). */
var OVIRE_DATA = {
  proge: {
${Object.keys(proge).sort().map(id => { const p = proge[id]; return `    ${id}: { n: ${p.n}, o: ${vrsta(p.o)}${p.d ? `, d: {\n${Object.keys(p.d).map(k => `      '${k}': ${vrsta(p.d[k])}`).join(',\n')} }` : ''} }`; }).join(',\n')}
  }
};
`;
if (require.main === module) {
  const a = process.argv.slice(2), ids = a.filter(x => !x.startsWith('--')), zapisi = a.includes('--zapisi'), preveri = a.includes('--preveri'), C = loadCore();
  const beri = () => { const s = {}; vm.runInNewContext(fs.readFileSync(FILE, 'utf8') + '\nthis.D = OVIRE_DATA;', s); return JSON.parse(JSON.stringify(s.D)).proge; }, proge = {}; let slabo = 0;
  for (const id of ids.length ? ids : PROGE) { const def = C.TRACKS.find(t => t.id === id); if (!def || def.test || def.pending || !PROGE.includes(id)) { console.log(id + ': ni na seznamu orodja (zamrznjena ali brez ovir)'); continue; } proge[id] = vnos(C, id, preveri ? 0 : a.includes('--vse') ? 2 : 1); }
  if (preveri) { const D = beri(); for (const id in proge) { const p = proge[id], b = D[id], ok = !!b && b.n === p.n && isto(b.o, p.o) && Object.keys(p.d || {}).join() === Object.keys(b.d || {}).join() && Object.keys(p.d || {}).every(k => isto(p.d[k], b.d[k])); console.log(id + ': ' + (ok ? 'enako kot v svetu' : 'RAZLIKA')); if (!ok) slabo++; } process.exit(slabo ? 1 : 0); }
  if (zapisi) { const D = ids.length && fs.existsSync(FILE) ? beri() : {}; fs.writeFileSync(FILE, besedilo(Object.assign(D, proge))); console.log('zapisano: ' + path.relative(ROOT, FILE) + ' (' + fs.statSync(FILE).size + ' B)'); }
}
module.exports = { meri, STOPNJE, PROGE };
