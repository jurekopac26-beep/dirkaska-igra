// Motorji v garaži brez brskalnika (docs/motorji.md): vozilo iz Render.kitTry, njegova odprtina in njegov motor iz js/garaza-motor/<id>.js.
// prostor: je motorni prostor kot v pravem avtu (rob karoserije, stene, dno, opora delov, hladilnik za masko).
// Uporablja ga tests/garaza-motor.test.js.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..'), DIR = path.join(ROOT, 'js/garaza-motor');
const { loadCore } = require('./core.js');
const { loadRender } = require('./deli-geo.js');

function nalozi() {
  const C = loadCore(), X = loadRender(C), THREE = X.THREE, w = { console };
  vm.createContext(w); w.window = w;
  for (const k of ['Math', 'Map', 'Set', 'Array', 'Object', 'Float32Array', 'Int32Array', 'Number']) w[k] = global[k];
  vm.runInContext(fs.readFileSync(path.join(DIR, 'seznam.js'), 'utf8'), w, { filename: 'seznam.js' });
  vm.runInContext(fs.readFileSync(path.join(DIR, 'osnova.js'), 'utf8'), w, { filename: 'osnova.js' });
  const mat = { barve: new THREE.MeshPhongMaterial({ vertexColors: true }) }; for (const k of ['rdeca', 'crna', 'krom', 'karbon']) mat[k] = new THREE.MeshPhongMaterial();
  const nacrt = (id) => { const f = path.join(DIR, id + '.js'); if (!fs.existsSync(f)) return undefined; vm.runInContext(fs.readFileSync(f, 'utf8'), w, { filename: id + '.js' }); return w.GarazaMotorji[id]; };
  // podatki zaprte karoserije za GarazaMotor.sestavi; null: vozilo nima haube z motorjem pod njo (docs/motorji.md, »Katera vozila«)
  const vozilo = (id) => { const M = C.MODELS.find(m => m.id === id), K = M && M.def ? X.Render.kitTry(M.id, M.def.look) : null, G = K && K.geo, U = G && G.userData; if (!U) return null;
    const P = C.partsOf(M), r = w.GarazaMotor.vhod(U, M, G.attributes.position.array, P, {}); return r && Object.assign(r, { mat }); };
  return { C, THREE, GM: w.GarazaMotor, seznam: w.GarazaMotorSeznam, nacrt, vozilo, model: (id) => C.MODELS.find(m => m.id === id) };
}
/* prostor(Z, v, r): v = Z.vozilo(id), r = GarazaMotor.sestavi(…). Napake, izmerjene na narisanih mrežah:
   rob: oglišče dela nad robom blatnikov ali maske (pri haubi, ki sega čez boke, OVOJ, velja samo zaprta hauba; to meri GarazaMotor.pregled),
   stene: rob odprtine, globlji od 6 cm, brez stene; dno: celica brez dna karoserije in brez ploskve korita,
   lebdi: del, pod katerim v nobeni celici ni opore do 3 cm; hladilnik: leži ali ni spredaj pri maski */
function prostor(Z, v, r) {
  const { THREE, GM } = Z, o = r.odp, C = GM.CELICA, B = GM.BARVE, nap = [], sj = o.sj, n = o.dn.length / sj, p = new THREE.Vector3(), je = (i, j) => i >= 0 && j >= 0 && i < n && j < sj && o.dn[i * sj + j] === o.dn[i * sj + j];
  const H = v.hauba[0]; let nos = -9, x = -9; const sm = o.x0 + o.x1 > 0 ? 1 : -1; { for (let i = H[0] * 3; i < H[1] * 3; i += 3) x = Math.max(x, v.p[i] * sm); for (let i = H[0] * 3; i < H[1] * 3; i += 3) if (v.p[i] * sm > x - 0.03) nos = Math.max(nos, v.p[i + 1]); }
  const tri = []; r.g.updateMatrixWorld(true); // trikotniki [x, y, z × 3, lastnik, stena, dno]
  const b = (h) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255], enako = (c, i, h) => Math.abs(c.getX(i) - h[0]) + Math.abs(c.getY(i) - h[1]) + Math.abs(c.getZ(i) - h[2]) < 0.01, bs = b(B.stena), bd = b(B.stena2);
  let nad = 0, naj = 0;
  r.g.traverse(q => { if (!q.isMesh || q.userData.hull) return; let w = q; while (w && !w.userData.bayEl) w = w.parent; const A = q.geometry.attributes.position, K = q.geometry.attributes.color, X = q.geometry.index, m = X ? X.count : A.count;
    for (let i = 0; i + 2 < m; i += 3) { const t = []; let k0 = 0; for (let j = 0; j < 3; j++) { const k = X ? X.array[i + j] : i + j; if (!j) k0 = k; p.fromBufferAttribute(A, k).applyMatrix4(q.matrixWorld); t.push(p.x, p.y, p.z);
        if (!o.ovoj) { const d = p.y - Math.min(o.rob(p.x) == null ? 9 : o.rob(p.x), nos + Math.max(0, x - sm * p.x) * 0.5 + 0.03); if (d > 0.001) { nad++; naj = Math.max(naj, d); } } }
      t.push(w, !!K && !w && enako(K, k0, bs), !!K && !w && enako(K, k0, bd)); tri.push(t); } });
  if (nad) nap.push('rob: ' + nad + ' oglišč nad robom karoserije (do ' + (naj * 100).toFixed(1) + ' cm)');
  const vz = (t, f) => { const N = Math.max(1, Math.ceil(Math.max(Math.hypot(t[3] - t[0], t[5] - t[2]), Math.hypot(t[6] - t[0], t[8] - t[2]), Math.hypot(t[6] - t[3], t[8] - t[5])) / (C * 0.7))); for (let a = 0; a <= N; a++) for (let c = 0; a + c <= N; c++) { const u = a / N, w = c / N, e = 1 - u - w; f(Math.round((t[0] * e + t[3] * u + t[6] * w) / C) - o.I0, t[1] * e + t[4] * u + t[7] * w, Math.round((t[2] * e + t[5] * u + t[8] * w) / C) - o.J0); } };
  const S = new Uint8Array(n * sj), D = new Uint8Array(n * sj); for (const t of tri) { if (t[10]) vz(t, (i, y, j) => { for (let a = -2; a <= 2; a++) for (let c = -2; c <= 2; c++) if (i + a >= 0 && j + c >= 0 && i + a < n && j + c < sj) S[(i + a) * sj + j + c] = 1; }); if (t[11]) vz(t, (i, y, j) => { if (je(i, j)) D[i * sj + j] = 1; }); }
  let rob = 0, brez = 0; for (let i = 0; i < n; i++) for (let j = 0; j < sj; j++) if (je(i, j) && !(je(i - 1, j) && je(i + 1, j) && je(i, j - 1) && je(i, j + 1))) { const k = i * sj + j; if (Math.min(o.st[k], o.ovoj ? o.rob((i + o.I0) * C) || 9 : 9) - o.dn[k] < 0.06) continue; rob++; if (!S[k]) brez++; }
  if (brez > 0.03 * rob) nap.push('stene: ' + brez + ' od ' + rob + ' celic roba brez stene');
  const luknja = o.prazno.filter(k => o.dn[k] === o.dn[k] && !D[k]).length; if (luknja > 0.03 * o.prazno.length) nap.push('dno: ' + luknja + ' od ' + o.prazno.length + ' celic brez dna');
  for (const d of r.deli) { let lo = 9; const cel = new Map(d.celice.map(k => [k, o.dn[k]])); if (d.obj) lo = new THREE.Box3().setFromObject(d.obj).min.y; else continue;   // (stalni kosi so v skupni mreži: postavi() jih spusti na dno ali na nosilec)
    for (const t of tri) if (t[9] !== d.obj && Math.min(t[1], t[4], t[7]) < lo + 0.01) vz(t, (i, y, j) => { const k = i * sj + j; if (je(i, j) && cel.has(k) && y < lo + 0.01 && y > cel.get(k)) cel.set(k, y); });
    const reza = lo - Math.max(...cel.values()); if (reza > 0.03) nap.push('lebdi: ' + d.ime + ' ' + (reza * 100).toFixed(1) + ' cm nad oporo'); }
  const h = r.deli.find(d => d.ime === 'hladilnik'); if (h) { const X = h.celice.map(k => Math.floor(k / sj)), deb = (Math.max(...X) - Math.min(...X) + 1) * C, vis = 2 * (h.vrh - h.y), od = (sm > 0 ? o.x1 - h.x : h.x - o.x0) / (o.x1 - o.x0);
    if (vis < deb) nap.push('hladilnik leži (' + (vis * 100).toFixed(0) + ' × ' + (deb * 100).toFixed(0) + ' cm)'); if (od > 0.4) nap.push('hladilnik ni za masko (' + Math.round(od * 100) + ' % prostora pred njim)'); }
  return nap;
}
module.exports = { prostor, nalozi, DIR, ROOT };
