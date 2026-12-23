// Trki C (#1627), korak c3: čelni trk v začetek zidu ali ograje (js/trki/celo.js, klic v Core wallCollide). Velja samo v načinu trkov
// »Realistična« (cv 6); Simulacija (cv 1) in vožnja brez dotika ostaneta do zadnje števke enaki (tests/brez-dotika.test.js).
//   A) nos zidu boksov (Spa, Bathurst): avto pripelje po odprtini naravnost v konec zidu. Prej: v enem koraku do 1 m vstran brez udarca
//      (docs/trki-realizem.md, odstopanje 16). Zdaj: čelni udarec, škoda, brez skoka (premik v koraku največ hitrost krat korak).
//   B) strm začetek ograje iz robov proge (Montreal, Sosnova): prej zdrs vstran brez udarca, zdaj udarec po pravi normali črte ograje.
// Kar ostane po starem do koraka c7 (boksi, stikalo KR_PIT): avto, ki ga igra že šteje v bokse (sredina na strani boksov), ni v Realistični.
//   node tests/celo-zidu.test.js
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { coreSource } = require('./lib/core.js');
const SIM = require('./lib/sim.js');
// jedro in modul iz iste naložitve (modul je zunaj Core, zato ga loadCore ne vrne); druga naložitev z izklopljenim modulom
const nalozi = () => new Function('module', 'exports', 'require', coreSource() + '\n;return { Core: Core, CELO: typeof TRKI_CELO !== "undefined" ? TRKI_CELO : null };')({ exports: {} }, {}, require);
const { Core: C, CELO } = nalozi(), BREZ = nalozi();
if (BREZ.CELO) BREZ.CELO.celo = () => 0;
const DT = 1 / 120;

const checks = [];
function check(name, cond, detail) { checks.push(!!cond); console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${detail ? '  ' + detail : ''}`); }

// en avto (rally) sam na progi, brez vnosov, 3 s. hit: najmočnejši udarec v ograjo (m/s); skok: največ, kolikor se je avto v koraku premaknil
// dlje od hitrost krat korak (m); dotik: koraki z dotikom ograje; boksi: koraki, ko ga igra šteje v bokse; odtis: lega in hitrost vsakega koraka
function tek(K, o) {
  Math.random = SIM.seeded(20261223); K.setTest({ cv: o.cv });
  const T = new K.Track(K.TRACKS.find(d => d.id === o.tid));
  const race = new K.Race(T, { numAI: 0, playerGrid: 1, laps: 99, playerModel: K.MODELS.find(m => m.id === 'rally'), assist: 2, seed: 9, difficulty: 1, damage: 2 });
  race.start();
  const c = race.player, P = o.kje(T, c), v = o.kmh / 3.6, m = c.m;
  c.place(P.x, P.z, P.h); c.locked = false; c.steer = 0; c.inSteer = c.inThr = c.inBrk = c.inHand = 0; c.digitalSteer = true;
  c.vx = Math.cos(P.h) * v; c.vz = Math.sin(P.h) * v;
  for (let g = 1; g <= m.gears.length; g++) { c.gear = g; if (v / m.rw * m.gears[g - 1] * m.final * 9.5493 < m.redline * 0.9) break; }
  T.query(c.x, c.z, -1, c.q);
  const h = crypto.createHash('sha256'), b = Buffer.alloc(48);
  let hit = 0, skok = 0, dotik = 0, boksi = 0;
  for (let k = 0; k < 3 * 120; k++) {
    const x = c.x, z = c.z, sp = Math.hypot(c.vx, c.vz);
    c.wallX = NaN; race.step(DT);
    skok = Math.max(skok, Math.hypot(c.x - x, c.z - z) - sp * DT); hit = Math.max(hit, c.hitWall);
    if (!Number.isNaN(c.wallX)) dotik++;
    if (c.inPit) boksi++;
    [c.x, c.z, c.h, c.vx, c.vz, c.w].forEach((n, i) => b.writeDoubleLE(n, i * 8)); h.update(b);
    c.hitWall = 0; c.hitCar = 0; c.fxWall = 0;   // (kot jih igra počisti po vsakem koraku)
  }
  return { hit, skok, dotik, boksi, dmg: c.dmg, kmh: Math.hypot(c.vx, c.vz) * 3.6, odtis: h.digest('hex').slice(0, 16) };
}
// 45 m pred nosom zidu boksov na vhodu, sredina avta na črti zidu + odmik (m; + proti boksom, - proti stezi), naravnost
const predNosom = (odmik) => (T) => { const J = T.pitJ(), sN = T.startS + J.ga, pz = T.pitAt(sN + 2), i = T.idx(sN - 45), off = pz.sd * (pz.wall + odmik);
  return { x: T.px[i] + T.nx[i] * off, z: T.pz[i] + T.nz[i] * off, h: T.hd[i] }; };
// najstrmejši odsek črte ograje (side 1 desna, -1 leva), ki se cesti bliža; avto 40 m prej, bok 0,3 m od ograje, naravnost
function najstrmejsi(T, side) { const B = side > 0 ? T.br : T.bl; let bi = -1, bk = 0; for (let i = 0; i < T.N - 1; i++) { const k = (B[i + 1] - B[i]) / T.ds; if (k < bk) { bk = k; bi = i; } } return { i: bi, k: bk }; }
const predStrmino = (side) => (T, c) => { const B = side > 0 ? T.br : T.bl, bi = najstrmejsi(T, side).i, is = (bi - 20 + T.N) % T.N, d0 = side * (B[bi] - 0.3 - c.m.wid / 2);
  return { x: T.px[is] + T.nx[is] * d0, z: T.pz[is] + T.nz[is] * d0, h: T.hd[is] }; };
const f = (r) => `udarec ${r.hit.toFixed(1)} m/s, skok ${(r.skok * 100).toFixed(0)} cm, škoda ${(r.dmg * 100).toFixed(1)} %, na koncu ${r.kmh.toFixed(0)} km/h`;

check('modul je naložen pred jedrom (index.html) in ima celo, nos, strmina', !!CELO && typeof CELO.celo === 'function' && typeof CELO.nos === 'function' && typeof CELO.strmina === 'function');
check('jedro modul kliče za varovalko typeof (maketa-delov ga ne nalaga) in samo v Realistični (krOn)',
  /typeof TRKI_CELO !== 'undefined' && TRKI_CELO\.celo && krOn\(c\)/.test(fs.readFileSync(path.join(__dirname, '..', 'js', 'core.js'), 'utf8')));
check('maketa-delov modula ne nalaga', !/trki\/celo\.js/.test(fs.readFileSync(path.join(__dirname, '..', 'maketa-delov', 'index.html'), 'utf8')));

// A) nos zidu boksov, 120 km/h
for (const tid of ['spa', 'bathurst']) {
  for (const od of tid === 'spa' ? [-0.6, -0.2, 0] : [0]) {
    const ime = `${tid}, nos zidu boksov, sredina avta ${od ? (od > 0 ? '+' : '') + od.toFixed(1) + ' m od črte zidu' : 'na črti zidu'}`;
    const r = tek(C, { tid, cv: 6, kmh: 120, kje: predNosom(od) }), s = tek(BREZ.Core, { tid, cv: 6, kmh: 120, kje: predNosom(od) }), sim = tek(C, { tid, cv: 1, kmh: 120, kje: predNosom(od) });
    check(`${ime}: Realistična, čelni udarec s škodo`, r.hit > 20 && r.dmg > 0.03 && r.kmh < 30, f(r));
    check(`${ime}: Realistična, brez skoka vstran`, r.skok < 0.02, `${(r.skok * 100).toFixed(1)} cm`);
    check(`${ime}: brez modula je skok brez udarca (test loči staro od novega)`, s.skok > 0.25 && s.hit < 1 && s.dmg === 0, f(s));
    check(`${ime}: Simulacija enaka kot brez modula`, sim.odtis === tek(BREZ.Core, { tid, cv: 1, kmh: 120, kje: predNosom(od) }).odtis, sim.odtis);
  }
}
{ // mimo nosa: nobenega dotika, ista vožnja z modulom in brez njega
  const r = tek(C, { tid: 'spa', cv: 6, kmh: 120, kje: predNosom(-1.2) }), s = tek(BREZ.Core, { tid: 'spa', cv: 6, kmh: 120, kje: predNosom(-1.2) });
  check('spa, 1,2 m mimo nosa po stezi: brez dotika, enako kot brez modula', r.dotik === 0 && r.hit === 0 && r.odtis === s.odtis, r.odtis);
}
for (const od of [0.2, 0.6, 1.2]) {   // (do c7: avto je v boksih, zato zunaj Realistične; ko c7 vklopi KR_PIT, se ta del testa spremeni)
  const r = tek(C, { tid: 'spa', cv: 6, kmh: 120, kje: predNosom(od) }), s = tek(BREZ.Core, { tid: 'spa', cv: 6, kmh: 120, kje: predNosom(od) });
  check(`spa, sredina avta +${od.toFixed(1)} m (igra ga šteje v bokse): do c7 enako kot brez modula`, r.boksi > 300 && r.odtis === s.odtis, `${r.odtis}, skok ${(r.skok * 100).toFixed(0)} cm`);
}

// B) strm začetek ograje iz robov proge
for (const [tid, side, kmh] of [['montreal', -1, 60], ['montreal', -1, 120], ['sosnova', -1, 120]]) {
  const ime = `${tid}, najstrmejši začetek ${side > 0 ? 'desne' : 'leve'} ograje, ${kmh} km/h`;
  const T = new C.Track(C.TRACKS.find(d => d.id === tid)), n = najstrmejsi(T, side);
  check(`${ime}: odsek je strm (nad K.s1)`, n.i >= 0 && -n.k > CELO.K.s1, `vzorec ${n.i}, naklon ${n.k.toFixed(2)}`);
  const o = { tid, cv: 6, kmh, kje: predStrmino(side) }, r = tek(C, o), s = tek(BREZ.Core, o), o1 = Object.assign({}, o, { cv: 1 });
  check(`${ime}: Realistična, udarec s škodo, brez skoka`, r.hit > 0.6 * kmh / 3.6 && r.dmg > 0.01 && r.skok < 0.02 && r.kmh < 30, f(r));
  check(`${ime}: brez modula zdrs vstran s skokom`, s.skok > 0.2 && s.hit < 0.3 * kmh / 3.6 && s.kmh > 30, f(s));
  check(`${ime}: Simulacija enaka kot brez modula`, tek(C, o1).odtis === tek(BREZ.Core, o1).odtis);
}

// strmina neposredno: položen prehod pod K.s0 ostane prečni odriv, strm dobi pravo normalo lomljenke in globino natanko do črte
{ const out = [0, 0, 0, 0, 0, 0, 0];
  const trk = (k) => ({ N: 8, ds: 2, open: false, br: [10, 10, 10, 10 + 2 * k, 10 + 2 * k, 10, 10, 10], bl: [10, 10, 10, 10, 10, 10, 10, 10] });
  const q = (d, br) => ({ a: 2, d, br, bl: 10, nx: 0, nz: 1, tx: 1, tz: 0 });   // (cesta vzdolž x, desno je +z)
  check('strmina: naklon pod K.s0 vrne 0 (prečni odriv kot doslej)', CELO.strmina({}, trk(-0.3), 0, q(9.9, 9.7), 0, 0, 0.2, 0, -1, out) === 0);
  check('strmina: črta, ki se odmika od ceste, položno, vrne 0', CELO.strmina({}, trk(0.3), 0, q(10.5, 10.3), 0, 0, 0.2, 0, -1, out) === 0);
  const k = -1.5, pen = 0.3, je = CELO.strmina({}, trk(k), 0, q(9 + pen, 9), 0, 0, pen, 0, -1, out), l = Math.sqrt(1 + k * k);
  check('strmina: strm odsek, prava normala lomljenke (nazaj in od ograje)', je === 1 && Math.abs(out[0] - k / l) < 1e-12 && Math.abs(out[1] + 1 / l) < 1e-12, `(${out[0].toFixed(3)}, ${out[1].toFixed(3)})`);
  check('strmina: globina je razdalja do črte po njeni normali', Math.abs(out[2] - pen / l) < 1e-12, `${out[2].toFixed(4)} : ${(pen / l).toFixed(4)}`);
  check('strmina: odriv, ki ni od črte ograje (drug rob), vrne 0', CELO.strmina({}, trk(k), 0, q(9.3, 9), 0, 0, 0.1, 0, -1, out) === 0);
  check('strmina: normala, ki ni prečna (stranska cesta, hrib), vrne 0', CELO.strmina({}, trk(k), 0, q(9.3, 9), 0, 0, 0.3, -0.6, -0.8, out) === 0);
}
{ // nosova zidu boksov sta natanko tam, kjer se odprtina konča
  const T = new C.Track(C.TRACKS.find(d => d.id === 'spa')), G = CELO.nosova(T), J = T.pitJ();
  const gap = (d) => { const p = T.pitAt(T.startS + d); return !p || !!p.gap; };
  check('nosova (Spa): na vhodu in izhodu, do pol metra od pitJ', !!G && Math.abs(G[0] - J.ga) <= 0.5 && Math.abs(G[1] - J.gb) <= 0.5, G ? `${G[0].toFixed(3)} (${J.ga}), ${G[1].toFixed(3)} (${J.gb})` : '');
  check('nosova (Spa): tik pred nosom odprtina, tik za njim zid', !!G && gap(G[0] - 0.001) && !gap(G[0] + 0.001) && gap(G[1] + 0.001) && !gap(G[1] - 0.001));
  check('nosova: proga brez boksov nima nosu', CELO.nosova(new C.Track(C.TRACKS.find(d => d.id === 'sosnova'))) === null);
}

const n = checks.length, bad = checks.filter(c => !c).length;
console.log(`\n${bad ? 'FAIL' : 'OK'}: ${n - bad}/${n} checks`);
process.exit(bad ? 1 : 0);
