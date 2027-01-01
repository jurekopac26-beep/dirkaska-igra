// Predmeti ob progi (P11), preizkus čez vse nezamrznjene proge: svet proge se zgradi v Nodu (tests/lib/svet.js), nato avto s 50 km/h
// zapelje v veliko drevo in v drugo trdno stvar (hiša, skala, zid: ustavi se, škoda), v majhno drevo (podre se, avto pelje naprej) in v lahek predmet
// (tabla, znak, količek, klop, miza: podre se, avto pelje naprej). Za vsako progo ena vrstica; »ni« pomeni, da take stvari v dosegu
// avtov na tej progi ni (šteje samo, kar stoji pred ograjo ali robom, do koder avto sme; drugo število v stolpcu so vse take stvari ob progi). Izhod 1, če kje vožnja ne da pričakovanega izida.
//   node tools/trki/predmeti-proge.js                 vse nezamrznjene proge
//   node tools/trki/predmeti-proge.js pikes spa      samo naštete
//   --nizka   najnižja raven grafike (manj rastja)   --podrobno   izpiše tudi poskuse
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');
const { coreSource } = require(path.join(ROOT, 'tests/lib/core.js'));
const { DT, seeded } = require(path.join(ROOT, 'tests/lib/sim.js'));
const { buildWorld } = require(path.join(ROOT, 'tests/lib/svet.js'));

const { C, S } = new Function('module', 'exports', 'require', coreSource() + '\n;return { C: Core, S: TRKI_PREDMETI };')({ exports: {} }, {}, require);
const arg = process.argv.slice(2), nizka = arg.includes('--nizka'), podrobno = arg.includes('--podrobno');
let ids = arg.filter(a => !a.startsWith('--'));
if (!ids.length) ids = C.TRACKS.filter(d => !d.test && !d.pending).map(d => d.id);
const orig = Math.random, V0 = 14, CAS = 2.2, ZALET = 10;
C.setTest && C.setTest({ cv: 6 });

const LAHKI = /^(tabla_|klop|miza|znak|kol_|kos_kul|kos_steb|stozec|sign$|post$|cone$)/;
const opts = { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 };

// ena vožnja: avto s sredine ceste ZALET m pred predmetom naravnost vanj, brez plina in volana
function vozi(T, list, floor, c, s) {
  Math.random = seeded(3); const r = new C.Race(T, opts), P = r.player; r.start(); P.locked = false;
  r.setProps(s ? list : [], floor);
  const L = T.len, i = T.idx(((c.s - ZALET) % L + L) % L), h = Math.atan2(c.z - T.pz[i], c.x - T.px[i]);
  P.place(T.px[i], T.pz[i], h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * V0; P.vz = Math.sin(h) * V0;
  let b = null; if (s && r.props && c.kind !== 'trdno') { let m = 1.5; for (const p of r.props) { const d = Math.hypot(p.x - c.x, p.z - c.z); if (d < m) { m = d; b = p; } } }
  const x0 = b ? b.x : 0, z0 = b ? b.z : 0; let hit = 0, vmin = 1e9, near = 1e9, kn = 0; const vs = [];
  for (let k = 0, n = Math.ceil(CAS / DT); k < n; k++) { Math.random = seeded(100 + k); P.inThr = 0; P.inBrk = 0; P.inSteer = 0; P.hitWall = 0; r.step(DT);
    const v = Math.hypot(P.vx, P.vz), d = Math.hypot(P.x - c.x, P.z - c.z); vs.push(v); if (d < near) { near = d; kn = k; }
    if (P.hitWall > hit) hit = P.hitWall; vmin = Math.min(vmin, v); }
  Math.random = orig;
  // vpo: hitrost četrt sekunde po tem, ko je avto najbližje stvari (lahka stvar vzame malo; kar stoji dlje za njo, se ne šteje)
  return { v: Math.hypot(P.vx, P.vz), vpo: vs[Math.min(vs.length - 1, kn + Math.round(0.25 / DT))], vmin, hit, near, dmg: typeof P.dmg === 'number' ? P.dmg : 0, b, zbit: !!b && (!b.sleep || b.dead || Math.hypot(b.x - x0, b.z - z0) > 0.3 || !!(b.trd && b.trd.off)) };
}

// razred stvari: do 40 najbližjih cesti; prva, pri kateri prosta vožnja (brez predmetov) pride do nje, odloča
function razred(T, props, floor, kand, velik) {
  if (!kand.length) return { izid: 'ni', n: 0 };
  const poskusi = [];
  for (const c of kand.slice(0, 40)) {
    const prosto = vozi(T, [], floor, c, false); if (!(prosto.near < 2.2 && prosto.vpo > 0.6 * V0)) { poskusi.push('nedosegljivo ' + c.m + ' m'); continue; }   // (rob proge ali breg avto ustavi že prej)
    const list = props.filter(p => Math.hypot(p.x - c.x, p.z - c.z) < 45); list.tla = props.tla;
    const a = vozi(T, list, floor, c, true);
    const ok = velik ? a.vmin < 0.35 * V0 && a.hit > 0 && a.dmg > 0 : a.zbit && a.vpo > 0.6 * prosto.vpo;
    if (!velik && !ok && props.some(p => p.kind === 'trdno' && Math.hypot(p.x - c.x, p.z - c.z) < 0.15)) return { izid: 'NAPAKA', n: kand.length, poskusi: poskusi.concat(c.m + ' m: lahka stvar in trdna na istem mestu') };   // (ista stvar dvakrat)
    if (!velik && !ok && props.some(p => p.kind === 'trdno' && Math.hypot(p.x - c.x, p.z - c.z) < 5)) { poskusi.push('nedosegljivo ' + c.m + ' m (trdna stvar tik ob njem)'); continue; }   // (med skalami ali debelimi drevesi: avto zadene najprej nje)
    poskusi.push(`${c.kind} ${c.m} m d ${c.d.toFixed(1)}: ${((velik ? a.v : a.vpo) * 3.6).toFixed(0)} km/h (prosto ${((velik ? prosto.v : prosto.vpo) * 3.6).toFixed(0)}), najmanj ${(a.vmin * 3.6).toFixed(0)}, škoda ${a.dmg.toFixed(3)}${velik ? '' : a.zbit ? ', zbit' : ', stoji'}`);
    if (ok) return { izid: 'ok', n: kand.length, poskusi };
    if (!velik || a.near < 3.5) return { izid: 'NAPAKA', n: kand.length, poskusi };   // (avto je prišel do stvari, izid pa ni pravi)
  }
  return { izid: 'nedosegljivo', n: kand.length, poskusi };
}

let slabo = 0; const t00 = Date.now();
console.log('proga | velikih dreves (v dosegu avta/vseh) | drugih trdnih | majhnih dreves | lahkih | veliko drevo | hiša, skala, zid | majhno drevo | tabla, znak, klop');
for (const id of ids) {
  const log = console.log, warn = console.warn; let W = null, err = null; console.log = () => {}; console.warn = (...a) => { if (a[0] === 'p11Svet') err = a[1]; };
  try { W = buildWorld(C, id, { density: 1, tier: nizka ? 0 : 2, pred: (ctx) => { vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/trki/predmeti.js'), 'utf8') + '\n;globalThis.TRKI_PREDMETI = TRKI_PREDMETI;', ctx); } }); } catch (e) { err = e; }
  console.log = log; console.warn = warn;
  if (err || !W) { slabo++; console.log(`${id} | NAPAKA gradnje: ${String(err && err.message).slice(0, 160)}`); continue; }
  if (W.T.setGround && W.out.groundH) W.T.setGround(W.out.groundH);   // (P22, ko je na veji: ob znanih narisanih tleh sme avto do 20 m od asfalta)
  const T = W.T, props = W.out.props || [], floor = W.out.propFloor || null, q = {}, K = { drevo: [], trdno: [], drevesce: [], lahki: [] }, vseh = { drevo: 0, trdno: 0, drevesce: 0, lahki: 0 };
  for (const p of props) { if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.z)) continue; const k = p.kind === 'trdno' ? (p.drevo ? 'drevo' : 'trdno') : /^drevesce/.test(p.kind) ? 'drevesce' : LAHKI.test(p.kind) ? 'lahki' : null; if (!k) continue;
    vseh[k]++; T.query(p.x, p.z, -1, q); if (!(q.i >= 0) || Math.abs(q.d) > (T.offG ? T.w + 19 : (q.d > 0 ? T.br[q.i] : T.bl[q.i]) - 0.4)) continue; const m = q.s - T.startS; if (T.open && (m < 30 || m > T.finishS - T.startS - 30)) continue;
    K[k].push({ kind: p.kind, x: p.x, z: p.z, r: p.r || 0, s: q.s, d: q.d, m: Math.round(m) }); }
  // (kar stoji za ograjo ali robom proge, ni v izboru: tja avto ne pride)
  for (const k in K) K[k].sort((a, b) => Math.abs(a.d) - Math.abs(b.d));
  const R = [razred(T, props, floor, K.drevo, true), razred(T, props, floor, K.trdno, true), razred(T, props, floor, K.drevesce, false), razred(T, props, floor, K.lahki, false)];
  if (R.some(r => r.izid === 'NAPAKA')) slabo++;
  console.log(`${id} | ${K.drevo.length}/${vseh.drevo} | ${K.trdno.length}/${vseh.trdno} | ${K.drevesce.length}/${vseh.drevesce} | ${K.lahki.length}/${vseh.lahki} | ${R.map(r => r.izid).join(' | ')}`);
  if (podrobno || R.some(r => r.izid === 'NAPAKA')) for (const r of R) if (r.poskusi) for (const p of r.poskusi) console.log('      ' + p);
}
console.log(`${ids.length} prog, ${slabo} z napako, ${((Date.now() - t00) / 1000).toFixed(0)} s`);
process.exit(slabo ? 1 : 0);
