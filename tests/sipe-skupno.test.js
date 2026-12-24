// Šipe, skupno pravilo (K202; js/trki/sipe.js, klic v jedru applyDamage): ob prvem večjem trku poči šipa na strani udarca, ob vsakem
// naslednjem večjem trku še ena, vse šipe so razbite, preden je vozilo uničeno in ni več vozno (odtrgano kolo ali 96 % škode).
// Preverjeno na dveh osebnih vozilih. Škoda, deli in kolesa ostanejo z modulom do zadnje števke enaki kot brez njega.
//   node tests/sipe-skupno.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { coreSource, pageScripts, ROOT } = require('./lib/core.js');
const nalozi = (src) => new Function('module', 'exports', 'require', src + '\n;return { C: Core, S: typeof TRKI_SIPE !== "undefined" ? TRKI_SIPE : null };')({ exports: {} }, {}, require);
const srcs = pageScripts(path.join(ROOT, 'index.html')), kc = srcs.findIndex(s => /(^|\/)core\.js$/.test(s));
const brezSrc = srcs.slice(0, kc + 1).filter(s => !/(^|\/)trki\/sipe\.js$/.test(s)).map(s => fs.readFileSync(path.join(ROOT, s), 'utf8')).join('\n;\n');

const checks = [];
function check(name, cond, detail) { checks.push(!!cond); console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${detail ? '  ' + detail : ''}`); }

const VOZILI = ['pkompaktni', 'plimuzina'];
// mesta udarcev: nos, zadek, leva, desna stran (x naprej, z v desno)
const mesta = (M) => { const hl = M.len * 0.5, hw = M.wid * 0.5; return [[hl, 0], [-hl, 0], [0, -hw], [0, hw]]; };
const unicen = (c) => c.dmg >= 0.96 || !!(c.wreck && c.wreck.wl);
const stanje = (c) => JSON.stringify([c.dmg, c.dz, c.cd, Object.keys(c.lost).sort(), c.wreck ? [c.wreck.wl, c.wreck.nL] : 0, c.lightOut, c.roofDmg]);
// vrsta enakih udarcev (amt = delež škode na udarec) do uničenja; kam(i, M) -> [lx, lz]
function vrsta(R, id, amt, kam) {
  const C = R.C, M = C.MODELS.find(m => m.id === id), c = new C.Car(M, { phys: 'cs' }); c.dmgMode = 2;
  const big = amt >= 0.04, log = [];
  for (let i = 0; i < 2000 && !unicen(c); i++) {
    const n0 = c.winOut.reduce((a, v) => a + (v ? 1 : 0), 0), w0 = c.winOut.slice(), p = kam(i, M);
    C.applyDamage(c, amt / (M.dmgK || 1), p[0], p[1]);
    log.push({ n0, n1: c.winOut.reduce((a, v) => a + (v ? 1 : 0), 0), w0, w1: c.winOut.slice(), p, u: unicen(c), d: c.dmg });
  }
  return { c, M, big, log, st: stanje(c) };
}

const Z = nalozi(coreSource()), B = nalozi(brezSrc);
check('modul je naložen pred jedrom (index.html)', !!Z.S && typeof Z.S.udarec === 'function' && Z.S.N === 4);
check('stran brez js/trki/sipe.js: jedro se naloži (varovalka typeof)', !!B.C && B.S === null);
check('D_VSE je pod najzgodnejšim uničenjem (odtrgano kolo od 70 % škode)', Z.S.D_PRVA < Z.S.D_VSE && Z.S.D_VSE < 0.7 && Z.S.poSkodi(Z.S.D_VSE) === 4 && Z.S.poSkodi(Z.S.D_PRVA - 0.01) === 0 && Z.S.poSkodi(Z.S.D_PRVA) === 1);

for (const id of VOZILI) {
  check(`${id}: vozilo obstaja`, !!Z.C.MODELS.find(m => m.id === id));
  const okrog = (i, M) => mesta(M)[i % 4], vNos = (i, M) => mesta(M)[0];
  // 1. prvi večji trk: šipa na strani udarca (vsaka od štirih strani posebej)
  for (let s = 0; s < 4; s++) { const r = vrsta(Z, id, 0.04, (i, M) => mesta(M)[s]), e = r.log[0];
    check(`${id}: prvi večji trk v stran ${s} razbije šipo te strani`, e.n0 === 0 && e.n1 >= 1 && e.w1[s] === 1, `šipe ${e.w1.join('')}`); }
  for (const [ime, kam] of [['okrog', okrog], ['v nos', vNos]]) {
    // 2. vsak naslednji večji trk še ena, dokler je katera cela
    const r = vrsta(Z, id, 0.04, kam), L = r.log;
    check(`${id}, večji trki ${ime}: vsak razbije vsaj še eno šipo, dokler je katera cela`, L.every(e => e.n0 === 4 || e.n1 >= e.n0 + 1), `po trkih: ${L.slice(0, 5).map(e => e.n1).join(' ')}`);
    check(`${id}, večji trki ${ime}: razbita šipa ostane razbita`, L.every(e => e.w0.every((v, k) => !v || e.w1[k])));
    // 3. vse razbite pred uničenjem: pred udarcem, ki vozilo uniči, so že vse razbite
    for (const [vr, amt] of [['večji (4 %)', 0.04], ['hudi (10 %)', 0.1], ['drobni (0,5 %)', 0.005]]) {
      const q = vrsta(Z, id, amt, kam), last = q.log[q.log.length - 1], vse = q.log.findIndex(e => e.n1 === 4);
      check(`${id}, ${vr} ${ime}: vozilo je na koncu uničeno`, last.u, `${q.log.length} udarcev`);
      check(`${id}, ${vr} ${ime}: vse šipe razbite pred udarcem, ki vozilo uniči`, last.n0 === 4 && vse >= 0 && vse < q.log.length - 1 && q.log[vse].d < 0.7, `vse po ${vse + 1}. udarcu (škoda ${(q.log[vse] || last).d.toFixed(2)}), uničeno po ${q.log.length}.`);
      // drobni udarci: brez večjega trka šipe pokajo po škodi, ena za drugo
      if (amt < 0.04) check(`${id}, ${vr} ${ime}: prva šipa po škodi od ${Z.S.D_PRVA}`, q.log.find(e => e.n1 > 0).d >= Z.S.D_PRVA - 0.02 || ime === 'v nos', `škoda ${q.log.find(e => e.n1 > 0).d.toFixed(2)}`);
      // škoda, deli, kolesa: z modulom enako kot brez njega
      const b = vrsta(B, id, amt, kam);
      check(`${id}, ${vr} ${ime}: škoda, deli in kolesa enaki kot brez modula`, q.st === b.st && q.log.length === b.log.length);
    }
    // zelo hud udarec (25 %): preostale šipe najpozneje z udarcem, ki vozilo uniči (nikoli pozneje)
    const z = vrsta(Z, id, 0.25, kam), zl = z.log[z.log.length - 1];
    check(`${id}, zelo hudi (25 %) ${ime}: ob uničenju so vse šipe razbite`, zl.u && zl.n1 === 4, `pred zadnjim udarcem ${zl.n0}/4`);
  }
}
const fail = checks.filter(v => !v).length;
console.log(`\n${checks.length - fail}/${checks.length} ok`);
process.exit(fail ? 1 : 0);
