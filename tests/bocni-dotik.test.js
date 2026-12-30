// Rahel bočni dotik dveh avtov, ki vozita vštric (nadgradnja trkov, jedro kTake, KV.real nvP): v načinu trkov »Realistična« avto pri 3°
// (60 km/h: približevanje 3 km/h) in volanu naravnost zasuka nos za največ 3° in je v 0,3 s spet miren, v Klasični in v Novi fiziki; v resnici
// takšen dotik da 1-2°, odmik za 5-20 cm in izgubo 0-2 km/h (docs/trki-realizem.md). Prej je v Novi fiziki nos zanihal za 4-5° stran in nazaj,
// ker je zakon lege ves skok smeri vožnje štel za zavoj poti. Večji zasuk v meritvah (tools/trki/avto-avto.js, side: 21° pri 60 km/h) je
// volan, ki ga tam avto po dotiku še 1,5 s drži v drugi avto: brez drugega avta je z istim volanom še večji. Avta se ne lepita: ko voznik
// obrne stran, gre avto stran skoraj tako, kot če drugega ne bi bilo.
//   node tests/bocni-dotik.test.js
// @run 15 s
// @run with ^js/core\.js$
'use strict';
const { loadCore } = require('./lib/core.js');
const { seeded } = require('./lib/sim.js');
const handling = require('./lib/handling.js');
const C = loadCore(), DT = 1 / 120, D = 180 / Math.PI, RIG = { cs: handling(C, 'cs'), nova: handling(C, 'nova') };

const checks = [];
function check(name, cond, detail) { checks.push(!!cond); console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${detail ? '  ' + detail : ''}`); }
const f1 = (v) => v.toFixed(1), f2 = (v) => v.toFixed(2);

// avto na ravnini, ki hitrost v (m/s) drži s plinom
function avto(H, id, x, z, h, v, igralec) {
  const c = H.mkCar(id, { v: 0 }), M = c.m; c.isPlayer = igralec; c.noReverse = true; c.place(x, z, h); c.vx = v * Math.cos(h); c.vz = v * Math.sin(h);
  for (let g = 1; g <= M.gears.length; g++) { c.gear = g; if (v / M.rw * M.gears[g - 1] * M.final * 9.5493 < M.redline * 0.9) break; }
  c._v = v; c._i = 0; return c;
}
function korak(H, c, volan) {
  const e = c._v - c.speed; c._i = C.clamp(c._i + e * 0.8 * DT, 0, 1); c.inThr = C.clamp(c._i + 0.35 * e, 0, 1); c.inSteer = volan; c.inBrk = c.inHand = 0;
  const r = c.isPlayer ? 16 : 10; c.steer += C.clamp(volan - c.steer, -r * DT, r * DT); c.step(DT, H.plane);
}
// A pod kotom o.kot (°) v bok B, ki vozi enako hitro naravnost ob njem; o.stran 1: B na desni, -1: na levi; o.volan(t po dotiku), + v B; o.sam: isti vhodi brez B
// (dotik ob istem času kot z B). obrat: največji zasuk nosu od dotika (° proti B), miren: od kdaj sta zasuk (pod 5 °/s) in zdrs (pod 3°)
// mirna; bok: pot vstran po o.sek (m); dv: sprememba hitrosti (km/h); rezaK: prostor med avtoma na koncu (m)
function dotik(o) {
  const H = RIG[o.phys], v = o.kmh / 3.6, s = o.stran || 1, R0 = Math.random; Math.random = seeded(64); C.setTest({ cv: o.cv || 6 });
  try {
    const A = avto(H, 'rally', 0, 0, s * o.kot / D, v, true), B = avto(H, 'rally', 0, s * (A.m.wid + 0.25), 0, v, false), vol = o.volan || (() => 0);
    let t0 = o.t0 == null ? null : o.t0, k0 = -1, h0 = 0, z0 = 0, v0 = 0, hB = 0, obrat = 0, wMax = 0, miren = 0, obratB = 0;
    const n = Math.round((o.sek || 2.5) / DT);
    for (let k = 1; k < 1200; k++) {
      const t = k0 < 0 ? -1 : (k - k0) * DT; korak(H, A, t < 0 ? 0 : s * vol(t)); korak(H, B, 0);
      const h = A.h, w = A.w, vx = A.vx, vz = A.vz, bh = B.h, imp = o.sam ? 0 : C.carCollide(A, B), sun = imp > 0 || A.w !== w || A.vx !== vx || A.vz !== vz;
      if (k0 < 0) { if (o.sam ? k * DT < t0 - 1e-9 : !sun) continue; k0 = k; h0 = h; hB = bh; z0 = A.z; v0 = Math.hypot(vx, vz); }
      const ob = s * (A.h - h0) * D, tt = (k - k0) * DT; if (Math.abs(ob) > Math.abs(obrat)) obrat = ob;
      wMax = Math.max(wMax, Math.abs(A.w) * D); obratB = Math.max(obratB, Math.abs(B.h - hB) * D);
      if (Math.abs(A.w) * D > 5 || Math.abs(Math.atan2(A.vz, A.vx) - A.h) * D > 3) miren = tt + DT;
      if (k - k0 >= n) break;
    }
    const rob = (c, m) => m * c.z + (Math.abs(Math.sin(c.h)) * c.m.len + Math.abs(Math.cos(c.h)) * c.m.wid) / 2;   // (najbolj oddaljen vogal v smeri m)
    return { t0: k0 * DT, obrat, wMax, miren, obratB, bok: s * (A.z - z0), dv: (Math.hypot(A.vx, A.vz) - v0) * 3.6, rezaK: -(rob(A, s) + rob(B, -s)), A, B };
  } finally { Math.random = R0; C.setTest(null); }
}

const NAJ = { 60: 2, 120: 2.5, 200: 3.5 };   // (° zasuka; približevanje 3, 6 in 10 km/h)
for (const phys of ['cs', 'nova']) {
  const I = phys === 'cs' ? 'Klasična' : 'Nova';
  for (const kmh of [60, 120, 200]) {
    const r = dotik({ phys, kmh, kot: 3 }), l = dotik({ phys, kmh, kot: 3, stran: -1 });
    check(`${I} ${kmh} km/h, dotik pri 3°, volan naravnost: nos obeh avtov največ ${NAJ[kmh]}° stran, miren v 0,3 s, hitrost do 2 km/h enaka, z leve kot z desne`,
      Math.abs(r.obrat) <= NAJ[kmh] && r.obratB <= NAJ[kmh] && r.miren <= 0.3 && Math.abs(r.dv) <= 2 && Math.abs(r.obrat - l.obrat) < 0.1 && Math.abs(r.bok - l.bok) < 0.05,
      `zasuk ${f1(r.obrat)}° (drugi avto ${f1(r.obratB)}°), miren po ${f2(r.miren)} s, hitrost ${f1(r.dv)} km/h, z leve ${f1(l.obrat)}°`);
    const V = (t) => (t < 1.5 ? 0.2 : 0), z = dotik({ phys, kmh, kot: 3, volan: V, sek: 1.5 }), b = dotik({ phys, kmh, kot: 3, volan: V, sek: 1.5, sam: true, t0: r.t0 });
    check(`${I} ${kmh} km/h, volan po dotiku 1,5 s v drugi avto: zasuk je od volana, ob drugem avtu manjši kot brez njega`, z.obrat > 0 && z.obrat < b.obrat - 2, `${f1(z.obrat)}° ob njem, ${f1(b.obrat)}° sam`);
    const P = (t) => (t > 0.3 && t < 0.9 ? -0.1 : 0), p = dotik({ phys, kmh, kot: 3, volan: P, sek: 1.6 }), q = dotik({ phys, kmh, kot: 3, volan: P, sek: 1.6, sam: true, t0: r.t0 });
    check(`${I} ${kmh} km/h, malo volana stran: avta se ne lepita, nos gre stran kot brez drugega avta, med njima je prostor`, p.obrat <= q.obrat + 0.3 && p.rezaK > 0.3, `zasuk ${f1(p.obrat)}° (sam ${f1(q.obrat)}°), po 1,6 s ${f2(p.rezaK)} m prostora`);
  }
}

// sunek v enem koraku (stk 0: brez mehkega stika Trki M5, kot ga ima še splet) brez deleža nvP nos v Novi fiziki zaniha; druge različice
// trkov nimajo ne enega ne drugega in se z njima ne spremenijo
{
  const K = C.KV.real, nvP = K.nvP, stk = K.stk, sled = (o) => { const r = dotik(o); return JSON.stringify([r.obrat, r.wMax, r.bok, r.dv, r.obratB, r.A.x, r.A.z, r.A.h, r.B.x, r.B.z, r.B.h]); };
  const st = [1, 2, 3, 4, 5].map(cv => sled({ phys: 'nova', kmh: 60, kot: 3, cv })), cs = sled({ phys: 'cs', kmh: 60, kot: 3 });
  let brez, st0, cs0; try { K.nvP = K.stk = 0; brez = dotik({ phys: 'nova', kmh: 60, kot: 3 }); st0 = [1, 2, 3, 4, 5].map(cv => sled({ phys: 'nova', kmh: 60, kot: 3, cv })); cs0 = sled({ phys: 'cs', kmh: 60, kot: 3 }); } finally { K.nvP = nvP; K.stk = stk; }
  check('nadzor: sunek v enem koraku brez nvP: nos v Novi fiziki pri 60 km/h zaniha za več kot 3,5°', Math.abs(brez.obrat) > 3.5, `${f1(brez.obrat)}°`);
  check('druge različice trkov (1-5) in Klasična fizika se z nvP in stk ne spremenijo do bita', st.join() === st0.join() && cs === cs0 && Object.keys(C.KV).every(id => id === 'real' || !('nvP' in C.KV[id] || 'stk' in C.KV[id])));
}

const slabih = checks.filter(x => !x).length;
console.log(slabih ? `FAIL: ${slabih} of ${checks.length} checks` : `${checks.length}/${checks.length} checks passed`);
process.exitCode = slabih ? 1 : 0;
