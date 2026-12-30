// Kup avtov na ozkem mestu v fiziki Nova (Trki M5, js/trki/stik.js, jedro kSoft in kVer v js/core.js; prijava pregleda 2. stopnje
// 29. 12. 2026: v koloni in gneči so avti zlezli drug v drugega in tako obstali). Cesta med dvema ograjama, vsak korak je cela dirka
// (Race.step): zastoj petih in osmih avtov, tudi s plinom do konca, kolona osmih, zaviranje kolone, gneča dvanajstih
// v dveh vrstah in dvaindvajsetih (toliko jih gre največ v dirko; tam je sunkov naenkrat več in za hip gre do 16 cm, prej do 19).
// Prekrivanje je debelina skupnega dela tega, kar je od karoserij OSTALO (zmečkana pločevina ne šteje, mreža 10 cm). Merilo je stik
// pred M5 (sunek v enem koraku, stk 0) v istih prizorih: mehki stik sme biti globlji samo za nekaj centimetrov in nikoli dlje časa.
// Drugi del (30. 12. 2026): kup s tovornjakom s prikolico, cisterno in cestnim vlakom.
//   node tests/kup-avtov.test.js            (tabela meritev: node tools/trki/kup.js)
// @run 10 s
// @run with ^js/core\.js$|^js/trki/(stik|potisk)\.js$|^tools/trki/(kup|posnetek|pripet)\.js$
'use strict';
const { coreSource } = require('./lib/core.js');
const K = require('../tools/trki/kup.js'), P = require('../tools/trki/pripet.js'), SIM = require('./lib/sim.js');
const { boxOv } = require('../tools/trki/posnetek.js');

const { C, S } = new Function('module', 'exports', 'require', coreSource() + '\n;return { C: Core, S: typeof TRKI_STIK !== "undefined" ? TRKI_STIK : null };')({ exports: {} }, {}, require);
const checks = [], SEMEN = 3;
function check(name, cond, detail) { checks.push(!!cond); console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${detail ? '  ' + detail : ''}`); }
const zStk = (v, f) => { const k = C.KV.real, s = k.stk; k.stk = v; try { return f(); } finally { k.stk = s; } };

check('mehki stik je vklopljen (js/trki/stik.js, KV.real.stk)', !!S && C.KV.real.stk === 1);
const L = K.CASES.map(cs => { const R = K.rig(C, 'nova'); return { n: cs.n, z: K.vrsta(C, R, cs, 6, SEMEN), m: zStk(0, () => K.vrsta(C, K.rig(C, 'nova'), cs, 6, SEMEN)) }; });
const s2 = (x) => x.toFixed(2), s1 = (x) => x.toFixed(1), opis = (f) => L.map(o => `${o.n} ${f(o)}`).join(', ');
const DO = { 'gneca-22': 18 };   // (cm; drugod 12)
for (const o of L) {
  const { z, m } = o, meja = DO[o.n] || 12;
  check(`${o.n}: nad 20 cm nikoli, nad 10 cm v ${SEMEN * 4} s največ 0,15 s dlje kot s prejšnjim stikom`, z.nad20 <= m.nad20 && z.nad10 <= m.nad10 + 0.15, `nad 10 cm ${s2(z.nad10)} s, nad 20 cm ${s2(z.nad20)} s; prejšnji stik ${s2(m.nad10)} in ${s2(m.nad20)} s`);
  check(`${o.n}: največja globina do ${meja} cm in do 5 cm nad prejšnjim stikom, na koncu do 11 cm`, z.najvec <= meja && z.najvec <= m.najvec + 5 && z.konec <= 11, `največ ${s1(z.najvec)} cm (${z.naj}), na koncu ${s1(z.konec)} cm; prejšnji stik ${s1(m.najvec)} cm`);
}
check('nikjer NaN', L.every(o => !o.z.nan && !o.m.nan));
check('kup se umiri: po 1,5 s ne trese več kot s prejšnjim stikom', L.every(o => o.z.trese <= o.m.trese), opis(o => `${o.z.trese}/${o.m.trese}`));
check('nihče ni skozi ograjo dlje kot s prejšnjim stikom (do 3 cm)', L.every(o => o.z.zid <= Math.max(o.m.zid, 0) + 3), opis(o => `${s1(o.z.zid)}/${s1(o.m.zid)}`));

// Kup s tovornjakom s prikolico. Zgib je tog in deluje na koncu koraka, zato je priklopnik avto rinil čez črto ograje (do 160 cm) ali lezel vanj, tudi
// kadar avta ni držalo nič (do 1,6 s v enem prizoru). Zdaj se sunki priklopnika rešijo pred ograjami (_tlStep), avto ob njem pa ima manj prostora (D_PRI v stik.js).
// Avta med priklopnikom in ograjo ne sme izstreliti kot milo iz roke (meja f v kPin): pri 200 km/h je prej v enem koraku dobil 40 km/h več, kot je imel kdorkoli.
// Prizor traja 4 s. Avti: [model, vzdolž (m), prečno (m), kot proti ograji (rad), km/h]; volan: krmilo tovornjaka proti ograji prvih 1,5 s, 0 = vsi samo drsijo.
const DT = 1 / 120;
const OB_OGRAJI = [
  ['cisterna in štirje pod 25°, 90 km/h', 0, ['cisterna', 0, 17.72, 0.436, 90], ['hudournik', -15.47, 10.8, 0.444, 98], ['jezek', -20.56, 8.87, 0.396, 106], ['tur', -25.71, 5.85, 0.41, 114], ['gad', -30.93, 4.06, 0.415, 122]],
  ['cisterna in štirje pod 12°, 180 km/h', 0, ['cisterna', 0, 18.26, 0.209, 180], ['vidra', -16.21, 15.18, 0.171, 188], ['zmaj', -21.76, 14.15, 0.178, 196], ['levk', -26.33, 13.25, 0.195, 204], ['modras', -31.66, 11.96, 0.233, 212]],
  ['cisterna zavije v dva ob sebi, 60 km/h', 0.3, ['cisterna', 0, 15.4, 0, 60], ['bizon', -7.1, 19.33, 0, 60], ['mravlja', -6.7, 17.48, 0, 60]],
  ['cestni vlak zavije v avto ob sebi, 60 km/h', 0.16, ['zrcalni', 0, 17.18, 0, 60], ['skobec', -11.36, 19.47, 0, 60]],
];
const V_KUPU = [
  [0, ['zrcalni', 0, 16.99, 0.785, 60], ['cisterna', -19.97, -2.84, 0.742, 68]],
  [0, ['zrcalni', 0, 16.99, 0.785, 180], ['lev', -19.96, -1.91, 0.769, 188]],
  [0, ['zrcalni', 0, 16.99, 0.785, 90], ['cisterna', -20.07, -2.94, 0.805, 98], ['vidra', -31.69, -14.01, 0.83, 106]],
  [0, ['zrcalni', 0, 16.99, 0.785, 130], ['zrcalni', -20.19, -3.2, 0.762, 138], ['pdruzinski', -40.07, -22.27, 0.829, 146], ['medved', -43.84, -26.14, 0.747, 154], ['kamen', -48.78, -31.79, 0.827, 162]],
  [0, ['zrcalni', 0, 18.22, 0.209, 90], ['perun', -25.6, 13.25, 0.221, 98], ['panter', -31.01, 12.2, 0.173, 106], ['levs', -36.17, 11.16, 0.175, 114], ['rally', -40.77, 10.14, 0.199, 122]],
  [0, ['pkompaktni', 0, 17.78, 1.571, 180], ['lev', 0, 12.99, 1.613, 188], ['tiger', 0, 7.34, 1.61, 196], ['cisterna', 0, 0.93, 1.535, 204], ['pelektricni', 0, -15.19, 1.527, 212]],
];
function prikolica(volan, avti) {   // cez, cezK: avto čez črto ograje (cm, največ in na koncu); v, vK: skupna debelina avta in tujega priklopnika (cm); nad20: s nad 20 cm; izs: za koliko m/s je po enem koraku kdo hitrejši od najhitrejšega prej
  const R0 = Math.random; Math.random = SIM.seeded(64); C.setTest({ cv: 6 });
  try {
    const R = P.rig(C, 'nova'), { r, cars } = R.race(avti.map(([id, s, d, th, v]) => ({ id, s, d, th, v: v / 3.6 }))), o = { cez: 0, cezK: 0, v: 0, vK: 0, nad20: 0, izs: 0, nan: false }, najv = () => Math.max(...cars.map(c => Math.hypot(c.vx, c.vz)));
    const telesa = cars.map(c => { const T = []; for (let t = c.tl; t; t = t.next) T.push(t); return T; });
    for (let k = 1; k <= 4 / DT; k++) {
      if (volan) cars.forEach((c, i) => { c.inSteer = !i && k * DT <= 1.5 ? R.sg * volan : R.lane(c, avti[i][2]); c.inThr = c.speed < avti[i][4] / 3.6 ? 0.6 : 0.1; });
      const v0 = najv(); r.step(DT); o.izs = Math.max(o.izs, najv() - v0);
      if (cars.concat(...telesa).some(t => !Number.isFinite(t.x + t.z + t.vx + t.vz + t.h + t.w))) { o.nan = true; break; }
      o.cezK = Math.max(0, ...cars.map(c => -100 * R.room(c))); o.cez = Math.max(o.cez, o.cezK);
      if (k % 6) continue;
      o.vK = 0; telesa.forEach((T, i) => T.forEach(t => cars.forEach((c, j) => { const q = i !== j && boxOv(t, c); if (q && q.pen > 0.02) o.vK = Math.max(o.vK, 100 * K.skupno(C, t, c)); })));
      o.v = Math.max(o.v, o.vK); if (o.vK > 20) o.nad20 += 6 * DT;
    }
    return o;
  } finally { Math.random = R0; C.setTest(null); }
}
const ogr = OB_OGRAJI.map(([, volan, ...avti]) => prikolica(volan, avti)), kup = V_KUPU.map(([volan, ...avti]) => prikolica(volan, avti));
ogr.forEach((o, i) => check(`prikolica, ${OB_OGRAJI[i][0]}: noben avto ni več kot 25 cm čez črto ograje, na koncu največ 3 cm`, o.cez <= 25 && o.cezK <= 3, `največ ${s1(o.cez)}, na koncu ${s1(o.cezK)} cm`));
check('prikolica v kupu: v šestih prizorih je skupaj največ 1,5 s več kot 20 cm v avtu', kup.reduce((a, o) => a + o.nad20, 0) <= 1.5, kup.map(o => `${s2(o.nad20)} s (največ ${s1(o.v)} cm)`).join(', '));
check('prikolica: na koncu ni v nobenem avtu več kot 15 cm', ogr.concat(kup).every(o => o.vK <= 15), ogr.concat(kup).map(o => s1(o.vK)).join(', '));
check('prikolica: nihče ni izstreljen, po enem koraku največ 3 m/s hitrejši od najhitrejšega prej', ogr.concat(kup).every(o => o.izs <= 3), ogr.concat(kup).map(o => s1(o.izs)).join(', '));
check('prikolica: nikjer NaN', ogr.concat(kup).every(o => !o.nan));

const failed = checks.filter(c => !c).length;
console.log(`\n${checks.length - failed}/${checks.length} ok`);
process.exit(failed ? 1 : 0);
