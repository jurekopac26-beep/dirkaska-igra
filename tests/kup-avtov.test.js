// Kup avtov na ozkem mestu v fiziki Nova (Trki M5, js/trki/stik.js, jedro kSoft in kVer v js/core.js; prijava pregleda 2. stopnje
// 29. 12. 2026: v koloni in gneči so avti zlezli drug v drugega in tako obstali). Cesta med dvema ograjama, vsak korak je cela dirka
// (Race.step): zastoj petih in osmih avtov, tudi s plinom do konca, kolona osmih, zaviranje kolone, gneča dvanajstih
// v dveh vrstah in dvaindvajsetih (toliko jih gre največ v dirko; tam je sunkov naenkrat več in za hip gre do 16 cm, prej do 19).
// Prekrivanje je debelina skupnega dela tega, kar je od karoserij OSTALO (zmečkana pločevina ne šteje, mreža 10 cm). Merilo je stik
// pred M5 (sunek v enem koraku, stk 0) v istih prizorih: mehki stik sme biti globlji samo za nekaj centimetrov in nikoli dlje časa.
//   node tests/kup-avtov.test.js            (tabela meritev: node tools/trki/kup.js)
// @run 10 s
// @run with ^js/core\.js$|^js/trki/(stik|potisk)\.js$|^tools/trki/(kup|posnetek|pripet)\.js$
'use strict';
const { coreSource } = require('./lib/core.js');
const K = require('../tools/trki/kup.js');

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

const failed = checks.filter(c => !c).length;
console.log(`\n${checks.length - failed}/${checks.length} ok`);
process.exit(failed ? 1 : 0);
