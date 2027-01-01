// P22 (vožnja s ceste brez ograje): visoke narisane stvari (stavbe, zidovi, stene) ob cesti, ki jih črte ovir prog ne poznajo. Orodja prog
// (tools/<id>-ovire.mjs) merijo samo do 11,5 m od asfalta in glede na višino ceste; ko so narisana tla znana (Track.setGround), sme avto do
// 15 oziroma 20 m od asfalta (OFF_WARN, OFF_FAR) in bi zapeljal skozi stavbo, ki stoji dlje, ali skozi hišo na bregu, kjer je črta proge
// opuščena, ker avto tam nosijo narisana tla. Orodje postavi svet proge v Node (tests/lib/svet.js) in zapiše js/data/s-ceste.js
// (bere ga Core Track.setGround: samo ob znanih narisanih tleh, brez sveta je vse kot prej).
//   node tools/s-ceste-ovire.js --zapisi        vse proge brez ograje izmerjene (4 hkrati), datoteka zapisana na novo
//   node tools/s-ceste-ovire.js --preveri       datoteka proti svetu (izhod 1 ob razliki); z id: samo te proge
//   node tools/s-ceste-ovire.js hakone          samo izpis (vsak niz: stran, metri, odmik od asfalta), datoteke ne spremeni
// KAJ JE VISOKA STVAR: trdna mreža (ne primerki dreves, ne prosojno, ne »rob« in »ao«, kot v orodjih prog), ploskev bolj strma od 60°, ki
// stoji NAD NARISANIMI TLEMI od višine odbijača (0,5 do 1,4 m) do vsaj 2 m (kos med 2 in 3 m nad tlemi največ pol metra vstran), vsaj 4 m
// vzdolž ceste. Nizki zidovi, skale, grmi, stebri in table niso zapisani. Strma tla sama niso stvar (tam avto ustavi narisani breg, offWall).
// Zapisano je le, kjer avta pred tem nič ne ustavi: dlje od 11 m od asfalta ali tam, kjer je črta proge ob znanih tleh opuščena.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFile } = require('child_process');
const ROOT = path.join(__dirname, '..'), FILE = path.join(ROOT, 'js', 'data', 's-ceste.js');
const { loadCore } = require(path.join(ROOT, 'tests/lib/core.js')), { seeded } = require(path.join(ROOT, 'tests/lib/sim.js')), { buildWorld } = require(path.join(ROOT, 'tests/lib/svet.js'));
const DALEC = 11, DO = 20.5, KOS = 0.6, PAS = 0.5, NIZ = [0.5, 1.4], VIS = [2, 3], MIN_DOLZ = 4, STRMO = 0.08, SIROKO = 2, SPREDAJ = 1;
// proge, kjer velja pravilo znanih narisanih tal (def.unfenced z dosegom vsaj 10 m); zamrznjenih ni
const proge = C => C.TRACKS.filter(d => d.unfenced && d.unfenced[0] >= 10 && !d.test && !d.pending).map(d => d.id);

function meri(C, id) {   // -> { n, c: [[stran, prvi vzorec, [odmik od sredine ceste v dm, na vsak vzorec]], ...] } ali null (proga brez pravila)
  const say = console.log, warn = console.warn, rnd = Math.random; console.log = console.warn = () => {}; let W;
  try { Math.random = seeded(1); W = buildWorld(C, id, { density: 1, tier: 2 }); } finally { Math.random = rnd; console.log = say; console.warn = warn; }
  const { T, scene, THREE } = W, G = W.out.groundH, N = T.N, CELL = 16;
  T.setGround(null); const R0 = T.rock; T.setGround(G, true); if (!T.offG || !T.rock) return null;
  // najbližji vzorec proge
  const grid = new Map(); for (let i = 0; i < N; i++) { const k = Math.floor(T.px[i] / CELL) * 100003 + Math.floor(T.pz[i] / CELL); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(i); }
  const near = (x, z, r) => { let bi = -1, bd = r * r; const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL), m = Math.ceil(r / CELL);
    for (let u = -m; u <= m; u++) for (let v = -m; v <= m; v++) { const a = grid.get((cx + u) * 100003 + cz + v); if (a) for (const i of a) { const d = (x - T.px[i]) ** 2 + (z - T.pz[i]) ** 2; if (d < bd) { bd = d; bi = i; } } } return bi; };
  const OUT = T.w + DO, niz = new Map(), vis = new Set(), mreze = []; let mi = -1;
  // kos strme ploskve: nizek (v višini odbijača) ali visok (2 do 3 m nad narisanimi tlemi); strma tla sama niso stvar
  const kos = (x, y, z) => { const i = near(x, z, OUT); if (i < 0) return; const d = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], k = d > 0 ? 1 : 0, e = Math.abs(d);
    if (e > OUT || e < (k ? T.br : T.bl)[i] + 0.2) return; const g = G(x, z), h = y - g, lo = h >= NIZ[0] && h <= NIZ[1]; if (!lo && !(h >= VIS[0] && h <= VIS[1])) return;
    if (Math.max(G(x + 1.2, z), G(x - 1.2, z), G(x, z + 1.2), G(x, z - 1.2), G(x + 0.85, z + 0.85), G(x - 0.85, z - 0.85), G(x + 0.85, z - 0.85), G(x - 0.85, z + 0.85)) > y - 0.3) return;
    const key = (k * N + i) * 64 + Math.min(63, Math.floor(e / PAS)); if (!lo) { vis.add(key); return; } const o = niz.get(key); if (!o || e < o[0]) niz.set(key, [e, g, mi]); };
  const rez = (A, B, D, gl) => { const L = Math.max(A.distanceTo(B), B.distanceTo(D), D.distanceTo(A));
    if (L > KOS && gl < 10) { const p = A.clone().lerp(B, 0.5), q = B.clone().lerp(D, 0.5), r = D.clone().lerp(A, 0.5); rez(A, p, r, gl + 1); rez(p, B, q, gl + 1); rez(r, q, D, gl + 1); rez(p, q, r, gl + 1); return; }
    kos((A.x + B.x + D.x) / 3, (A.y + B.y + D.y) / 3, (A.z + B.z + D.z) / 3); };
  const mehko = m => /^(rob|ao)/.test(m.name || '') || [].concat(m.material).every(q => !q || q.transparent || q.alphaTest > 0 || q.visible === false || q.depthWrite === false);
  const viden = m => { for (let o = m; o; o = o.parent) if (o.visible === false) return false; return true; };
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), v = [0, 1, 2].map(() => new THREE.Vector3()); scene.updateMatrixWorld(true);
  scene.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !viden(m) || mehko(m) || !m.geometry || !m.geometry.attributes.position) return;
    const p = m.geometry.attributes.position, ix = m.geometry.index, c = ix ? ix.count : p.count; mi++; const q0 = [].concat(m.material)[0] || {}; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);
    mreze.push((m.name || m.parent && m.parent.name || '?') + ', ' + (c / 3 | 0) + ' trik., ' + (bb.max.x - bb.min.x).toFixed(0) + ' x ' + (bb.max.y - bb.min.y).toFixed(0) + ' x ' + (bb.max.z - bb.min.z).toFixed(0) + ' m, ' + (q0.map ? 'slika' : q0.vertexColors ? 'barve oglišč' : q0.color ? '#' + q0.color.getHexString() : '?'));
    for (let t = 0; t + 2 < c; t += 3) { for (let q = 0; q < 3; q++) v[q].fromBufferAttribute(p, ix ? ix.getX(t + q) : t + q).applyMatrix4(m.matrixWorld);
      const L = Math.max(v[0].distanceTo(v[1]), v[1].distanceTo(v[2]), v[2].distanceTo(v[0])); if (near((v[0].x + v[1].x + v[2].x) / 3, (v[0].z + v[1].z + v[2].z) / 3, OUT + L) < 0) continue;
      e1.subVectors(v[1], v[0]); e2.subVectors(v[2], v[0]); e1.cross(e2); if (e1.lengthSq() < 1e-4) continue; e1.normalize(); if (Math.abs(e1.y) > STRMO) continue;   // (ploskev brez površine ni stena; nagnjena tabla ob kontrolni točki tudi ne)
      if (Math.max(Math.hypot(v[0].x - v[1].x, v[0].z - v[1].z), Math.hypot(v[1].x - v[2].x, v[1].z - v[2].z), Math.hypot(v[2].x - v[0].x, v[2].z - v[0].z)) < SIROKO) continue;
      rez(v[0], v[1], v[2], 0); } });
  // črta: na vzorec in stran najbližja visoka stvar, pred katero avta nič ne ustavi in pred katero tla niso višja (avto ne pride nanjo od zgoraj)
  const c = [], st = { dalec: 0, opusceno: 0 }, kaj = [];
  for (const k of [0, 1]) { const A = new Float32Array(N), M = new Int32Array(N).fill(-1), sg = k ? 1 : -1, b = k ? T.br : T.bl;
    for (let i = 0; i < N; i++) { if (T.offK && T.offK[i] & (k ? 2 : 1) || T.offH && T.offH[k][i]) continue; const drzi = T.rock[k][i], bila = R0 && R0[k][i];
      for (let n = Math.floor(b[i] / PAS); n < 64; n++) { const key = (k * N + i) * 64 + n, o = niz.get(key); if (!o || !(vis.has(key) || vis.has(key - 1) || n < 63 && vis.has(key + 1))) continue; const e = o[0];
        if (drzi > 0 && drzi < e + 0.3) break; const far = e > T.w + DALEC; if (!far && !(bila > 0 && !(drzi > 0) && e > bila - 1)) continue;
        if ([0.75, 1.5].some(u => G(T.px[i] + T.nx[i] * sg * (e - u), T.pz[i] + T.nz[i] * sg * (e - u)) - o[1] > SPREDAJ)) continue;
        A[i] = e; M[i] = o[2]; break; } }
    for (let i = 1; i < N - 1; i++) if (!A[i] && A[i - 1] && A[i + 1]) A[i] = (A[i - 1] + A[i + 1]) / 2;   // (luknja enega vzorca)
    for (let i = 0; i < N;) { if (!A[i]) { i++; continue; } let j = i; while (j + 1 < N && A[j + 1]) j++;
      if ((j - i) * T.ds >= MIN_DOLZ) { const r = []; for (let u = i; u <= j; u++) { r.push(Math.round(A[u] * 10)); st[A[u] > T.w + DALEC ? 'dalec' : 'opusceno']++; } c.push([k ? 1 : -1, i, r]);
        kaj.push([...new Set(Array.from(M.subarray(i, j + 1)).filter((x, u) => A[i + u] && x >= 0))].map(x => '#' + x + ' ' + mreze[x]).join('; ')); } i = j + 1; } }
  return { n: N, c, T, st, kaj };
}
const besedilo = P => `/* P22 (vožnja s ceste brez ograje): visoke narisane stvari ob cesti (stavbe, zidovi, stene), ki jih črte ovir prog (def.rock) ne poznajo:
   dlje od 11 m od asfalta (orodja prog merijo do 11,5 m) ali tam, kjer je črta proge ob znanih narisanih tleh opuščena. Brez njih je avto
   zapeljal skoznje. USTVARJENA DATOTEKA: node tools/s-ceste-ovire.js --zapisi (ne popravljaj je na roke; po spremembi sveta teh prog
   znova, primerjava s svetom: --preveri). proge: <id>: { n: število vzorcev proge ob meritvi (Track.N; drugačen N = vnos ne velja),
   c: nizi [stran (-1 leva, 1 desna), prvi vzorec, [odmik črte od sredine ceste v dm, na vsak vzorec]] }.
   Bere Core Track.setGround: samo ob znanih narisanih tleh (v igri); brez sveta (testi brez sveta, golden) se nič ne spremeni. */
var S_CESTE_DATA = {
  proge: {
${Object.keys(P).sort().map(id => `    ${id}: { n: ${P[id].n}, c: [${P[id].c.map(r => `[${r[0]},${r[1]},[${r[2].join(',')}]]`).join(',')}] }`).join(',\n')}
  }
};
`;
const beri = () => { const s = {}; vm.runInNewContext(fs.readFileSync(FILE, 'utf8') + '\nthis.D = S_CESTE_DATA;', s); return JSON.parse(JSON.stringify(s.D)).proge; };

if (require.main === module) {
  const a = process.argv.slice(2), ids = a.filter(x => !x.startsWith('--')), zapisi = a.includes('--zapisi'), preveri = a.includes('--preveri'), C = loadCore(), vse = proge(C);
  if (a.includes('--json')) { const m = meri(C, ids[0]); process.stdout.write(JSON.stringify(m ? { n: m.n, c: m.c, st: m.st, ds: m.T.ds } : null)); }
  else if (!zapisi && !preveri) for (const id of ids) { const m = meri(C, id); if (!m) { console.log(id + ': brez pravila znanih tal'); continue; } const T = m.T;
    console.log(`${id}: ${m.c.length} nizov, ${(m.c.reduce((s, r) => s + r[2].length, 0) * T.ds).toFixed(0)} m (dlje od ${DALEC} m: ${(m.st.dalec * T.ds).toFixed(0)} m, namesto opuščene črte proge: ${(m.st.opusceno * T.ds).toFixed(0)} m)`);
    m.c.forEach(([sd, i, r], u) => console.log(`   ${sd > 0 ? 'desno' : 'levo'} ${(i * T.ds - T.startS).toFixed(0)} do ${((i + r.length - 1) * T.ds - T.startS).toFixed(0)} m, ${(Math.min(...r) / 10 - T.w).toFixed(1)} do ${(Math.max(...r) / 10 - T.w).toFixed(1)} m od asfalta   [${m.kaj[u]}]`)); }
  else { const L = (ids.length ? ids : vse).filter(id => vse.includes(id) || (console.log(id + ': ni na seznamu (zamrznjena ali brez pravila)'), false)), P = {}; let k = 0, teče = 0, slabo = 0;
    const konec = () => { const D = fs.existsSync(FILE) ? beri() : {};
      if (preveri) { for (const id of L) { const p = P[id], b = D[id], ok = p ? !!b && b.n === p.n && JSON.stringify(b.c) === JSON.stringify(p.c) : !b; console.log(id + ': ' + (ok ? 'enako kot v svetu' : 'RAZLIKA')); if (!ok) slabo++; } process.exit(slabo ? 1 : 0); }
      const Z = ids.length ? D : {}; for (const id of L) { if (P[id]) Z[id] = P[id]; else delete Z[id]; } fs.writeFileSync(FILE, besedilo(Z)); console.log('zapisano: ' + path.relative(ROOT, FILE) + ' (' + fs.statSync(FILE).size + ' B)'); };
    const naprej = () => { if (k >= L.length) { if (!teče) konec(); return; } const id = L[k++]; teče++;
      execFile(process.execPath, [__filename, id, '--json'], { maxBuffer: 1 << 28 }, (err, out) => { teče--; if (err) { console.error(id + ': ' + err.message); process.exit(2); }
        const m = JSON.parse(out); if (m && m.c.length) { P[id] = { n: m.n, c: m.c }; console.log(`${id}: ${m.c.length} nizov, ${(m.c.reduce((s, r) => s + r[2].length, 0) * m.ds).toFixed(0)} m (dlje ${(m.st.dalec * m.ds).toFixed(0)} m, namesto opuščene črte ${(m.st.opusceno * m.ds).toFixed(0)} m)`); } else console.log(id + ': nič');
        naprej(); }); };
    for (let u = 0; u < 4; u++) naprej(); }
}
module.exports = { meri, proge, beri };
