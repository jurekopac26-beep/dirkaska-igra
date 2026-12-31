// Trki C (#1627), korak c3: čelni trk v začetek zidu ali ograje (js/trki/celo.js, klic v Core wallCollide). Velja samo v načinu trkov
// »Realistična« (cv 6); Simulacija (cv 1) in vožnja brez dotika ostaneta do zadnje števke enaki (tests/brez-dotika.test.js).
//   A) nos zidu boksov (Spa, Bathurst): avto pripelje po odprtini naravnost v konec zidu. Prej: v enem koraku do 1 m vstran brez udarca
//      (docs/trki-realizem.md, odstopanje 16). Zdaj: čelni udarec, škoda, brez skoka (premik v koraku največ hitrost krat korak).
//   B) strm začetek ograje iz robov proge (Montreal, Sosnova): prej zdrs vstran brez udarca, zdaj udarec po pravi normali črte ograje.
//   E) fizika Nova (Trki M5): pločevina se ob ograji mečka več korakov, avto na strmem začetku ograje in na nosu zidu boksov ne skoči.
// Od koraka c7 (boksi, stikalo KR_PIT) velja isto za avto, ki ga igra že šteje v bokse (sredina na strani boksov): nos zidu da čelni udarec.
//   node tests/celo-zidu.test.js
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { coreSource } = require('./lib/core.js');
const SIM = require('./lib/sim.js');
// jedro in modul iz iste naložitve (modul je zunaj Core, zato ga loadCore ne vrne); druga naložitev z izklopljenim modulom
const nalozi = (predelaj) => new Function('module', 'exports', 'require', (predelaj ? predelaj(coreSource()) : coreSource()) + '\n;return { Core: Core, CELO: typeof TRKI_CELO !== "undefined" ? TRKI_CELO : null };')({ exports: {} }, {}, require);
const { Core: C, CELO } = nalozi(), BREZ = nalozi();
if (BREZ.CELO) { BREZ.CELO.celo = BREZ.CELO.svet = () => 0; BREZ.CELO.K.dale = Infinity; }   // (K.dale: tudi brez poznejše meje premika v enem koraku, K1862)
// tretja naložitev s togo prečno mejo globine 1 m (stanje 4d12944, pregled #2169 jo je zavrnil): z njo test loči staro mejo od nove
const MEJA = 'pen > K.glob * Math.max(1, Math.abs(kk))', imaMejo = coreSource().split(MEJA).length === 2, TOGA = nalozi((s) => s.replace(MEJA, 'pen > K.glob'));
if (TOGA.CELO) TOGA.CELO.K.dale = Infinity;
const DT = 1 / 120;
// Sosnova je dobila zglajeno ograjo (28. 12., tools/sosnova/ograja.js) in nima več kratkih strmih zob. Zobje so tu ohranjeni kot preizkusna črta: ista proga samo s
// prvimi devetimi vnosi def.walls (pred OGRAJA), da test modul še naprej preverja na istih strmih odsekih desne in leve ograje. Prava Sosnova je pri geometriji spodaj.
for (const K of [C, BREZ.Core, TOGA.Core]) { const d = K.TRACKS.find(t => t.id === 'sosnova'); K.TRACKS.push(Object.assign({}, d, { id: 'sosnova-zobje', walls: d.walls.slice(0, 9) })); }

const checks = [];
function check(name, cond, detail) { checks.push(!!cond); console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${detail ? '  ' + detail : ''}`); }
// strmina neposredno, avto v udarcu: vogal gre 20 m/s prečno v ograjo (nad K.v1; (nx, nz) je prečna normala iz ograje). Avto, ki na črti sloni, je spodaj
const strm = (T, k, q, wx, wz, pen, nx, nz, out) => CELO.strmina({ vx: -20 * nx, vz: -20 * nz, w: 0 }, T, k, q, wx, wz, pen, nx, nz, out);

// en avto (rally) sam na progi, brez vnosov, 3 s. hit: najmočnejši udarec v ograjo (m/s); skok: največ, kolikor se je avto v koraku premaknil
// dlje od hitrost krat korak (m); dotik: koraki z dotikom ograje; boksi: koraki, ko ga igra šteje v bokse; odtis: lega in hitrost vsakega koraka
// vstran: največ, kolikor lega po koraku odstopa od hitrosti pred njim ali po njem (m; premik, ki ga ne naredi hitrost, tudi če je avto med njim počasnejši)
// prva: udarec in škoda, dokler je avto na strani ceste, na kateri je začel (ob prvi ograji); po odhodu od nje gre v ovinku lahko še čez cesto v nasprotno
function tek(K, o) {
  Math.random = SIM.seeded(20261223); K.setTest({ cv: o.cv });
  const T = new K.Track(K.TRACKS.find(d => d.id === o.tid));
  const race = new K.Race(T, { numAI: 0, playerGrid: 1, laps: 99, playerModel: K.MODELS.find(m => m.id === 'rally'), assist: 2, seed: 9, difficulty: 1, damage: 2, phys: o.phys });
  race.start();
  const c = race.player, P = o.kje(T, c), v = o.kmh / 3.6, m = c.m;
  c.place(P.x, P.z, P.h); c.locked = false; c.steer = 0; c.inSteer = c.inThr = c.inBrk = c.inHand = 0; c.digitalSteer = true;
  c.vx = Math.cos(P.h) * v; c.vz = Math.sin(P.h) * v;
  for (let g = 1; g <= m.gears.length; g++) { c.gear = g; if (v / m.rw * m.gears[g - 1] * m.final * 9.5493 < m.redline * 0.9) break; }
  T.query(c.x, c.z, -1, c.q);
  const h = crypto.createHash('sha256'), b = Buffer.alloc(48);
  let hit = 0, skok = 0, vstran = 0, dotik = 0, boksi = 0, prva = null; const stran = c.q.d;
  for (let k = 0; k < 3 * 120; k++) {
    const x = c.x, z = c.z, vx = c.vx, vz = c.vz, sp = Math.hypot(vx, vz);
    c.wallX = NaN; race.step(DT);
    if (k) vstran = Math.max(vstran, Math.min(Math.hypot(c.x - x - vx * DT, c.z - z - vz * DT), Math.hypot(c.x - x - c.vx * DT, c.z - z - c.vz * DT)));
    if (!prva && stran * c.q.d < 0) prva = { hit, dmg: c.dmg };
    skok = Math.max(skok, Math.hypot(c.x - x, c.z - z) - sp * DT); hit = Math.max(hit, c.hitWall);
    if (!Number.isNaN(c.wallX)) dotik++;
    if (c.inPit) boksi++;
    [c.x, c.z, c.h, c.vx, c.vz, c.w].forEach((n, i) => b.writeDoubleLE(n, i * 8)); h.update(b);
    c.hitWall = 0; c.hitCar = 0; c.fxWall = 0;   // (kot jih igra počisti po vsakem koraku)
  }
  return { hit, skok, vstran, dotik, boksi, prva: prva || { hit, dmg: c.dmg }, dmg: c.dmg, kmh: Math.hypot(c.vx, c.vz) * 3.6, odtis: h.digest('hex').slice(0, 16) };
}
// 45 m pred nosom zidu boksov na vhodu, sredina avta na črti zidu + odmik (m; + proti boksom, - proti stezi), naravnost
const predNosom = (odmik) => (T) => { const J = T.pitJ(), sN = T.startS + J.ga, pz = T.pitAt(sN + 2), i = T.idx(sN - 45), off = pz.sd * (pz.wall + odmik);
  return { x: T.px[i] + T.nx[i] * off, z: T.pz[i] + T.nz[i] * off, h: T.hd[i] }; };
// najstrmejši odsek črte ograje (side 1 desna, -1 leva), ki se cesti bliža v smeri vožnje (dir 1 naprej, -1 nazaj); avto 40 m prej, bok 0,3 m od
// ograje, naravnost. V obratni smeri je začetek odseka njegov vzorec i + 1.
// Štejejo samo odseki s prostim zaletom: ograja nikjer v zadnjih 40 m ni bliže od začetka avta, sicer bi ga test postavil ZA ograjo in bi ga igra v
// prvem koraku prestavila na progo (nova šikana na Bathurstu, 5414 m: 17 m za ograjo). brezPeska: začetek odseka tudi ni v pesku.
function najstrmejsi(T, side, dir = 1, brezPeska = false) { const B = side > 0 ? T.br : T.bl, G = side > 0 ? T.gravR : T.gravL; let bi = -1, bk = 0;
  const prost = (v) => { for (let j = 1; j <= 20; j++) if (B[((v - dir * j) % T.N + T.N) % T.N] < B[v] - 0.3) return false; return !(brezPeska && G[v]); };
  for (let i = 0; i < T.N - 1; i++) { const k = dir * (B[i + 1] - B[i]) / T.ds; if (k < bk && prost(dir > 0 ? i : i + 1)) { bk = k; bi = i; } } return { i: bi, k: bk }; }
// (zam: začetek zamaknjen za toliko m naprej v smeri vožnje; z njim prvi dotik pade v različne dele koraka)
const naProgi = (T, c, is, side, rob, dir, zam = 0) => { const i = (is % T.N + T.N) % T.N, d0 = side * (rob - c.m.wid / 2), h = T.hd[i] + (dir < 0 ? Math.PI : 0); return { x: T.px[i] + T.nx[i] * d0 + Math.cos(h) * zam, z: T.pz[i] + T.nz[i] * d0 + Math.sin(h) * zam, h }; };
const predStrmino = (side, dir = 1, zam = 0) => (T, c) => { const B = side > 0 ? T.br : T.bl, v = najstrmejsi(T, side, dir).i + (dir < 0 ? 1 : 0); return naProgi(T, c, v - dir * 20, side, B[v] - 0.3, dir, zam); };
// končna točka poševnega zidu: vzorec, kjer se strmi del (nad K.s0) v smeri vožnje konča; bok avta gre cez m čez črto za njo, torej zadene zadnji košček
function konec(T, side, dir) { const B = side > 0 ? T.br : T.bl; let e = najstrmejsi(T, side, dir).i; while (dir * (B[e + 1] - B[e]) / T.ds < -CELO.K.s0) e += dir; return dir > 0 ? e : e + 1; }
const predKoncem = (side, dir, cez, zalet = 20) => (T, c) => {   // (zalet: vzorcev pred končno točko)
  const B = side > 0 ? T.br : T.bl, e = konec(T, side, dir); return naProgi(T, c, e - dir * zalet, side, B[e] + cez, dir); };
// avto postavljen na vzorec is, bok cez m čez črto ograje pri vzorcu v (že v ograji)
const vOgraji = (side, dir, is, v, cez) => (T, c) => naProgi(T, c, is, side, (side > 0 ? T.br : T.bl)[v] + cez, dir);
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
for (const od of [0.2, 0.6]) {   // sredina avta že na strani boksov (igra ga šteje v bokse): od c7 (KR_PIT) velja Realistična tudi tu
  const ime = `spa, sredina avta +${od.toFixed(1)} m (igra ga šteje v bokse)`, o = { tid: 'spa', cv: 6, kmh: 120, kje: predNosom(od) }, o1 = Object.assign({}, o, { cv: 1 });
  const r = tek(C, o), s = tek(BREZ.Core, o), sim = tek(C, o1);
  check(`${ime}: Realistična, čelni udarec s škodo, brez skoka vstran`, r.boksi > 300 && r.hit > 15 && r.dmg > 0.02 && r.kmh < 30 && r.skok < 0.02, f(r));
  check(`${ime}: brez modula je skok brez udarca (test loči staro od novega)`, s.boksi > 300 && s.skok > 0.2 && s.hit < 1 && s.dmg === 0, f(s));
  check(`${ime}: Simulacija enaka kot brez modula`, sim.odtis === tek(BREZ.Core, o1).odtis, sim.odtis);
}
{ // mimo nosa po strani boksov: ista vožnja z modulom in brez njega
  const o = { tid: 'spa', cv: 6, kmh: 120, kje: predNosom(1.2) }, r = tek(C, o), s = tek(BREZ.Core, o);
  check('spa, 1,2 m mimo nosa po boksih: enako kot brez modula', r.boksi > 300 && r.dmg === 0 && r.odtis === s.odtis, f(r));
}

// B) strm začetek ograje iz robov proge
for (const [tid, side, kmh] of [['montreal', -1, 60], ['montreal', -1, 120], ['sosnova-zobje', -1, 120]]) {
  const ime = `${tid}, najstrmejši začetek ${side > 0 ? 'desne' : 'leve'} ograje, ${kmh} km/h`;
  const T = new C.Track(C.TRACKS.find(d => d.id === tid)), n = najstrmejsi(T, side);
  check(`${ime}: odsek je strm (nad K.st1)`, n.i >= 0 && -n.k > CELO.K.st1, `vzorec ${n.i}, naklon ${n.k.toFixed(2)}`);
  const o = { tid, cv: 6, kmh, kje: predStrmino(side) }, r = tek(C, o), s = tek(BREZ.Core, o), o1 = Object.assign({}, o, { cv: 1 });
  check(`${ime}: Realistična, udarec s škodo, brez skoka`, r.hit > 0.6 * kmh / 3.6 && r.dmg > 0.01 && r.skok < 0.02 && r.kmh < 30, f(r));
  check(`${ime}: brez modula zdrs vstran s skokom`, s.skok > 0.2 && s.hit < 0.3 * kmh / 3.6 && s.kmh > 30, f(s));
  check(`${ime}: Simulacija enaka kot brez modula`, tek(C, o1).odtis === tek(BREZ.Core, o1).odtis);
}

// položna razširitev na začetku ograje (K1862; naklon 0,15 do 0,35): do te naloge samo prečni odriv, avto je ob njej v vsakem koraku skočil vstran brez
// pravega udarca. Avto 20 m pred mestom, bok 1 m od ograje, naravnost. Mera: pri pravem udarcu lega odstopa največ za pot, ki jo vogal v enem koraku
// naredi s hitrostjo udarca (toliko je bil čez črto); premik, ki je nekajkrat daljši, ni udarec
for (const [tid, side, dir, m] of [['zandvoort', -1, -1, 1556], ['monaco', -1, 1, 1116], ['bathurst', 1, 1, 2988]]) for (const kmh of [120, 200]) {
  const ime = `${tid}, položen začetek ${side > 0 ? 'desne' : 'leve'} ograje pri ${m} m${dir > 0 ? '' : ' v obratni smeri'}, ${kmh} km/h`;
  const o = { tid, cv: 6, kmh, kje: (T, c) => { const v = Math.round(m / T.ds) - dir * 10, B = side > 0 ? T.br : T.bl; return naProgi(T, c, v, side, B[v] - 1, dir); } };
  const r = tek(C, o), n = Object.assign({}, CELO.K); Object.assign(CELO.K, { s0: 0.35, s1: 0.7 });
  const s = tek(C, o); Object.assign(CELO.K, n);
  const v = (r) => `${f(r)}, premik vstran ${(r.vstran * 100).toFixed(1)} cm`;
  check(`${ime}: udarec s škodo, premik ni daljši od poti udarca`, r.hit > 0.1 * kmh / 3.6 && r.dmg > 0 && r.vstran < r.hit * DT, v(r));
  check(`${ime}: s staro mejo (0,35 in 0,7) šibek udarec in premik, daljši od petkratne poti udarca`, s.hit < 0.3 * r.hit && s.vstran > 5 * s.hit * DT, v(s));
}

// strmina neposredno: položen prehod pod K.s0 ostane prečni odriv, strm dobi pravo normalo lomljenke in globino natanko do črte
{ const out = [0, 0, 0, 0, 0, 0, 0];
  const trk = (k) => ({ N: 8, ds: 2, open: false, br: [10, 10, 10, 10 + 2 * k, 10 + 2 * k, 10, 10, 10], bl: [10, 10, 10, 10, 10, 10, 10, 10] });
  const q = (d, br) => ({ a: 2, d, br, bl: 10, nx: 0, nz: 1, tx: 1, tz: 0 });   // (cesta vzdolž x, desno je +z)
  const kp = 0.6 * CELO.K.s0;   // (položno: pod mejo, ki velja; stalnih 0,3 je od K1862 nad njo)
  check('strmina: naklon pod K.s0 vrne 0 (prečni odriv kot doslej)', strm(trk(-kp), 0, q(10 - kp + 0.2, 10 - kp), 0, 0, 0.2, 0, -1, out) === 0);
  check('strmina: črta, ki se odmika od ceste, položno, vrne 0', strm(trk(kp), 0, q(10 + kp + 0.2, 10 + kp), 0, 0, 0.2, 0, -1, out) === 0);
  const k = -1.5, pen = 0.3, je = strm(trk(k), 0, q(9 + pen, 9), 0, 0, pen, 0, -1, out), l = Math.sqrt(1 + k * k);
  check('strmina: strm odsek, prava normala lomljenke (nazaj in od ograje)', je === 1 && Math.abs(out[0] - k / l) < 1e-12 && Math.abs(out[1] + 1 / l) < 1e-12, `(${out[0].toFixed(3)}, ${out[1].toFixed(3)})`);
  check('strmina: globina je razdalja do črte po njeni normali', Math.abs(out[2] - pen / l) < 1e-12, `${out[2].toFixed(4)} : ${(pen / l).toFixed(4)}`);
  check('strmina: odriv, ki ni od črte ograje (drug rob), vrne 0', strm(trk(k), 0, q(9.3, 9), 0, 0, 0.1, 0, -1, out) === 0);
  check('strmina: normala, ki ni prečna (stranska cesta, hrib), vrne 0', strm(trk(k), 0, q(9.3, 9), 0, 0, 0.3, -0.6, -0.8, out) === 0);
}
// C) dodatek po pregledu #2169: desna stran, vožnja v obratni smeri, končna točka zidu
// (Bathurst 70 in ne 60 km/h: pred ograjo je trava namesto peska, ki avto bolj ustavi; ob dotiku je hitrost taka kot prej s 60)
for (const [tid, side, dir, kmh] of [['bathurst', 1, 1, 120], ['bathurst', 1, 1, 70], ['sosnova-zobje', 1, -1, 120], ['montreal', -1, -1, 120], ['montreal', -1, -1, 60]]) {
  const ime = `${tid}, ${side > 0 ? 'desna' : 'leva'} ograja, vožnja ${dir > 0 ? 'naprej' : 'v obratni smeri'}, ${kmh} km/h`;
  const T = new C.Track(C.TRACKS.find(d => d.id === tid)), n = najstrmejsi(T, side, dir);
  check(`${ime}: odsek je strm (nad K.st1)`, n.i >= 0 && -n.k > CELO.K.st1, `vzorec ${n.i}, naklon ${n.k.toFixed(2)}`);
  const o = { tid, cv: 6, kmh, kje: predStrmino(side, dir) }, r = tek(C, o), s = tek(BREZ.Core, o), o1 = Object.assign({}, o, { cv: 1 });
  check(`${ime}: Realistična, udarec s škodo, brez skoka`, r.hit > 0.4 * kmh / 3.6 && r.dmg > 0.01 && r.skok < 0.02 && r.kmh < 30, f(r));
  check(`${ime}: brez modula šibkejši udarec in zdrs vstran s skokom`, s.skok > 0.04 && s.hit < 0.7 * r.hit && s.kmh > 30, f(s));
  check(`${ime}: Simulacija enaka kot brez modula`, tek(C, o1).odtis === tek(BREZ.Core, o1).odtis);
}
for (const kmh of [60, 120]) {   // (60 km/h s krajšim zaletom: ob ograji je trava, s 40 m avto v 3 s do nje ne pride) končna točka: bok avta zadene zadnjih 5 cm poševnega dela, tik pred vzorcem, kjer se zid poravna
  const ime = `sosnova, desna ograja v obratni smeri, končna točka poševnega dela, ${kmh} km/h`;
  const o = { tid: 'sosnova-zobje', cv: 6, kmh, kje: predKoncem(1, -1, 0.05, kmh < 100 ? 12 : 20) }, r = tek(C, o), s = tek(BREZ.Core, o), o1 = Object.assign({}, o, { cv: 1 });
  check(`${ime}: Realistična, udarec, skok manjši kot brez modula`, r.hit > 0.4 * kmh / 3.6 && r.dmg > 0.01 && r.skok < 0.06 && r.skok < s.skok, f(r));
  check(`${ime}: brez modula zdrs vstran brez škode`, s.skok > 0.08 && s.prva.hit < 3 && s.prva.dmg === 0, `ob tej ograji udarec ${s.prva.hit.toFixed(1)} m/s; vse 3 s: ${f(s)}`);
  check(`${ime}: Simulacija enaka kot brez modula`, tek(C, o1).odtis === tek(BREZ.Core, o1).odtis);
}
{ // resnična geometrija: odriv modula na strmih odsekih (obe strani, začetek, sredina in konec odseka). S sredine odseka, če ostane v istem odseku, pristane
  // na črti (ostanek pod 3 % globine); ob končni točki odseka (sosednji odsek, ovinek) vogal nikoli ni globlje kot pred odrivom in hkrati globlje kot s
  // prečnim odrivom.
  const pen1 = (q, rt) => rt ? q.d - q.br : -q.bl - q.d;
  for (const tid of ['kildare', 'sosnova', 'sosnova-zobje', 'montreal', 'bathurst']) {
    const T = new C.Track(C.TRACKS.find(d => d.id === tid)); let n = 0, sred = 0, naj = 0, slabse = 0, robni = 0;
    for (const side of [1, -1]) { const B = side > 0 ? T.br : T.bl;
      for (let a = 0; a < T.N - 1; a++) { const kk = (B[a + 1] - B[a]) / T.ds; if (Math.abs(kk) <= CELO.K.s0) continue;
        for (const tt of [0.002, 0.5, 0.998]) for (const pen of [0.05, 0.3, 0.8]) {
          const cx = T.px[a] + (T.px[a + 1] - T.px[a]) * tt, cz = T.pz[a] + (T.pz[a + 1] - T.pz[a]) * tt, q0 = {}, q = {}, q2 = {}, q3 = {}, out = [];
          T.query(cx, cz, a, q0); const d = side * (B[a] + (B[a + 1] - B[a]) * tt + pen), px = cx + q0.nx * d, pz = cz + q0.nz * d;
          T.query(px, pz, a, q); const rt = q.d > 0, p0 = pen1(q, rt), sg = rt ? -1 : 1;
          if (q.k >= 0 || (rt ? 1 : -1) !== side || !(p0 > 0) || !strm(T, 0, q, 0, 0, p0, sg * q.nx, sg * q.nz, out)) continue;
          T.query(px + out[0] * out[2], pz + out[1] * out[2], q.i, q2); T.query(px + sg * q.nx * p0, pz + sg * q.nz * p0, q.i, q3);
          const r = (q2.d > 0) === rt ? pen1(q2, rt) : -99, rb = (q3.d > 0) === rt ? pen1(q3, rt) : -99;
          n++; if (tt === 0.5 && q2.a === q.a) { sred++; naj = Math.max(naj, Math.abs(r) / p0); } else if (tt !== 0.5) robni++;
          if (r > p0 + 1e-6 && r > rb + 0.02) slabse++;
        } } }
    check(`${tid}, strmi odseki obeh ograj: odriv s sredine odseka pristane na črti`, sred > 50 && naj < 0.03, `${sred} točk, največji ostanek ${(100 * naj).toFixed(1)} % globine`);
    check(`${tid}, strmi odseki obeh ograj: ob končni točki odseka vogal ni globlje kot prej`, robni > 100 && slabse === 0, `${robni} točk ob končnih točkah, slabših ${slabse} od ${n}`);
  }
}
{ // Kildare, desno 496 do 500 m v obratni smeri (pregled #2169, točka 2): avto, ki je že več metrov v ograji na notranji strani lasnice. Poševni
  // odriv tam ne velja (K.glob); z izklopljeno mejo globine bi bil skok za več kot meter večji (test loči staro od novega). Od K1862 gre avto iz ograje v
  // nekaj korakih (K.dale, K.naKorak), ne več v enem kot brez modula.
  const T = new C.Track(C.TRACKS.find(d => d.id === 'kildare')), v = 244;
  check('kildare: desna ograja se pri 488 do 500 m zoži za več kot 5 m (notranja stran lasnice)', T.br[v] - T.br[v + 6] > 5, `${T.br[v].toFixed(1)} m pri ${(v * T.ds).toFixed(0)} m, ${T.br[v + 6].toFixed(1)} m pri ${((v + 6) * T.ds).toFixed(0)} m`);
  for (const [is, kmh] of [[v + 5, 60], [v + 5, 160], [v + 6, 60], [v + 6, 160]]) {
    const o = { tid: 'kildare', cv: 6, kmh, kje: vOgraji(1, -1, is, v, -0.3) }, r = tek(C, o), s = tek(BREZ.Core, o);
    const g = CELO.K.glob, da = CELO.K.dale; CELO.K.glob = CELO.K.dale = Infinity; const st = tek(C, o); CELO.K.glob = g; CELO.K.dale = da;
    const ime = `kildare, obratna smer, avto ${(T.br[v] - 0.3 - T.br[is]).toFixed(1)} m v desni ograji pri ${(is * T.ds).toFixed(0)} m, ${kmh} km/h`;
    check(`${ime}: iz ograje v nekaj korakih, brez modula v enem`, r.skok < 0.45 && s.skok > 3, `največ na korak ${r.skok.toFixed(2)} m, brez modula ${s.skok.toFixed(2)} m`);
    check(`${ime}: brez meje globine je skok več kot meter večji`, st.skok > s.skok + 1, `${st.skok.toFixed(2)} m`);
  }
  for (const kmh of [60, 120, 160]) {   // ista ograja, vožnja v obratni smeri ob njej (začetek 4 m pred 488 m): največji skok ni večji kot brez modula
    const o = { tid: 'kildare', cv: 6, kmh, kje: vOgraji(1, -1, v + 2, v, -0.3) }, r = tek(C, o), s = tek(BREZ.Core, o);
    check(`kildare, obratna smer ob desni ograji od 492 m, ${kmh} km/h: skok ni večji kot brez modula`, r.skok <= s.skok + 0.02, `z modulom ${r.skok.toFixed(2)} m, brez ${s.skok.toFixed(2)} m`);
  }
}
{ // projekcija vogala v ostrem ovinku preskoči na drugi krak ceste (K1862): ograja tam stoji bliže osi, zato je bil vogal naenkrat več metrov »v njej« in
  // avto je v enem koraku preskočil čez ovinek. Vogal se primerja z najbližjim odsekom iste ograje (TRKI_CELO.svet), odriv je po korakih (TRKI_CELO.mera).
  // Avto ob ograji kot v igri: bok 0,3 m od nje, zasukan 8° proti njej; na Rastru (odprta proga) je črta Track.rock
  const obOgraji = (side, dir, s, kot) => (T, c) => { const i = Math.floor(s / T.ds), B = side > 0 ? T.br : T.bl, a = kot / 57.29578 * side * dir, d = side * (B[i] - 0.3 - c.m.wid / 2 * Math.cos(a) - c.m.len / 2 * Math.abs(Math.sin(a)));
    return { x: T.px[i] + T.nx[i] * d, z: T.pz[i] + T.nz[i] * d, h: T.hd[i] + (dir < 0 ? Math.PI : 0) + a }; };
  for (const [tid, side, dir, s, kmh, kot, prej] of [['zandvoort', 1, -1, 3120, 120, 8, 5], ['spa', 1, -1, 6660, 120, 8, 5], ['spa', -1, 1, 6660, 120, 8, 3], ['rastro', 1, 1, 2696, 60, 8, 0.4]]) for (const phys of ['cs', 'nova']) {
    const o = { tid, cv: 6, phys, kmh, kje: obOgraji(side, dir, s, kot) }, r = tek(C, o), b = tek(BREZ.Core, o);
    check(`${tid} ${phys}, ${side > 0 ? 'desna' : 'leva'} ograja v ostrem ovinku od ${s} m, ${kmh} km/h: ograja avta ne prestavi čez ovinek`, r.vstran < 0.4 && b.vstran > prej, `največ ${r.vstran.toFixed(2)} m na korak, brez pravila ${b.vstran.toFixed(2)} m`);
  }
}
{ // strmina neposredno, kar je manjkalo: leva stran, črta, ki se cesti bliža v obratni smeri, končna točka odseka, konec odprte proge, meja globine
  const out = [0, 0, 0, 0, 0, 0, 0], K0 = -1.5, pen = 0.3, l = Math.sqrt(1 + K0 * K0);
  const trk = (kd, kl, open) => ({ N: 8, ds: 2, open: !!open, br: [10, 10, 10, 10 + 2 * kd, 10 + 2 * kd, 10, 10, 10 + (open ? 2 * kd : 0)], bl: [10, 10, 10, 10 + 2 * kl, 10 + 2 * kl, 10, 10, 10] });
  const q = (a, d, br, bl) => ({ a, d, br, bl, nx: 0, nz: 1, tx: 1, tz: 0 });   // (cesta vzdolž x, desno je +z, levo -z)
  let je = strm(trk(0, K0), 0, q(2, -(9 + pen), 10, 9), 0, 0, pen, 0, 1, out);
  check('strmina: leva stran, strm odsek, normala nazaj in od ograje (zrcalno desni)', je === 1 && Math.abs(out[0] - K0 / l) < 1e-12 && Math.abs(out[1] - 1 / l) < 1e-12 && Math.abs(out[2] - pen / l) < 1e-12, `(${out[0].toFixed(3)}, ${out[1].toFixed(3)}), globina ${out[2].toFixed(4)}`);
  check('strmina: leva stran, položno (pod K.s0) vrne 0', strm(trk(0, -0.6 * CELO.K.s0), 0, q(2, -(10.2 - 0.6 * CELO.K.s0), 10, 10 - 0.6 * CELO.K.s0), 0, 0, 0.2, 0, 1, out) === 0);
  je = strm(trk(-K0, 0), 0, q(2, 11 + pen, 11, 10), 0, 0, pen, 0, -1, out);
  check('strmina: črta, ki se cesti bliža v obratni smeri (desno), normala naprej in od ograje', je === 1 && Math.abs(out[0] + K0 / l) < 1e-12 && Math.abs(out[1] + 1 / l) < 1e-12 && Math.abs(out[2] - pen / l) < 1e-12, `(${out[0].toFixed(3)}, ${out[1].toFixed(3)})`);
  je = strm(trk(0, -K0), 0, q(2, -(11 + pen), 10, 11), 0, 0, pen, 0, 1, out);
  check('strmina: črta, ki se cesti bliža v obratni smeri (levo), normala naprej in od ograje', je === 1 && Math.abs(out[0] + K0 / l) < 1e-12 && Math.abs(out[1] - 1 / l) < 1e-12, `(${out[0].toFixed(3)}, ${out[1].toFixed(3)})`);
  check('strmina: končna točka, odsek za strmim (raven) vrne 0', strm(trk(K0, 0), 0, q(3, 7 + pen, 7, 10), 0, 0, pen, 0, -1, out) === 0);
  check('strmina: končna točka, odsek pred strmim (raven) vrne 0', strm(trk(K0, 0), 0, q(1, 10 + pen, 10, 10), 0, 0, pen, 0, -1, out) === 0);
  check('strmina: odprta proga, zadnji vzorec (naslednjega ni) vrne 0', strm(trk(K0, 0, true), 0, q(7, 7 + pen, 7, 10), 0, 0, pen, 0, -1, out) === 0);
  je = strm(trk(K0, 0, true), 0, q(6, 9 + pen, 9, 10), 0, 0, pen, 0, -1, out);
  check('strmina: odprta proga, zadnji odsek (strm) dobi pravo normalo', je === 1 && Math.abs(out[0] - K0 / l) < 1e-12 && Math.abs(out[1] + 1 / l) < 1e-12);
  const zap = { N: 8, ds: 2, open: false, br: [7, 7, 7, 7, 7, 7, 7, 10], bl: [10, 10, 10, 10, 10, 10, 10, 10] };
  je = strm(zap, 0, q(7, 9 + pen, 9, 10), 0, 0, pen, 0, -1, out);
  check('strmina: sklenjena proga, odsek čez šiv (zadnji vzorec do prvega) dobi pravo normalo', je === 1 && Math.abs(out[0] - K0 / l) < 1e-12 && Math.abs(out[1] + 1 / l) < 1e-12);
  // meja globine: K.glob m poti vzdolž ceste, torej prečno K.glob krat naklon (naklon 1,5: 1,5 m); pod naklonom 1 ostane K.glob
  const g = CELO.K.glob, m15 = g * Math.abs(K0), mej = (kd, sred, p) => strm(trk(kd, 0), 0, q(2, sred + p, sred, 10), 0, 0, p, 0, -1, out);
  check('strmina: naklon 1,5, prečna globina nad K.glob in pod K.glob krat naklon še velja (toga meja 1 m jo je zavrnila)', mej(K0, 9, g + 0.2) === 1 && g + 0.2 < m15);
  check('strmina: naklon 1,5, globina do K.glob krat naklon še velja', mej(K0, 9, m15) === 1);
  check('strmina: naklon 1,5, globlje od K.glob krat naklon (avto je že v ograji) vrne 0, prečni odriv kot doslej', mej(K0, 9, m15 + 0.01) === 0);
  check('strmina: naklon 0,8 (pod 1), meja ostane K.glob', mej(-0.8, 9.2, g) === 1 && mej(-0.8, 9.2, g + 0.01) === 0);
  check('strmina: naklon 3,17 (Montreal, 2778 m), prvi dotik pri 250 km/h (0,58 m poti, 1,83 m prečno) velja', mej(-3.17, 6.83, 250 / 3.6 / 120 * 3.17) === 1);
}
// D) popravek po drugem pregledu #2169: pri 200 km/h in več je toga prečna meja 1 m zavrnila del prvih dotikov s strmim začetkom ograje (avto je
// zdrsnil mimo brez udarca). Montreal, leva ograja, naprej (2778 m) in v obratni smeri (2724 m), 8 zamikov začetka po 0,1 m.
check('meja globine v modulu je K.glob krat naklon (ena vrstica, test jo zamenja s togo)', imaMejo);
for (const [dir, kmh] of [[1, 200], [1, 250], [-1, 200], [-1, 250]]) {
  const ime = `montreal, leva ograja, vožnja ${dir > 0 ? 'naprej' : 'v obratni smeri'}, ${kmh} km/h, 8 zamikov`;
  const o = (zam) => ({ tid: 'montreal', cv: 6, kmh, kje: predStrmino(-1, dir, zam) }), Z = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7];
  const r = Z.map(z => tek(C, o(z))), st = Z.map(z => tek(TOGA.Core, o(z))), v = kmh / 3.6;
  const slab = r.filter(x => !(x.hit > 0.6 * v && x.dmg > 0.01 && x.skok < 0.02 && x.kmh < 30)).length, izg = st.filter(x => x.hit < 0.3 * v).length;
  check(`${ime}: Realistična, v vsakem zamiku udarec s škodo, brez skoka`, slab === 0, `udarec ${Math.min(...r.map(x => x.hit)).toFixed(1)} do ${Math.max(...r.map(x => x.hit)).toFixed(1)} m/s, največji skok ${(100 * Math.max(...r.map(x => x.skok))).toFixed(0)} cm`);
  check(`${ime}: s togo mejo 1 m se udarec vsaj v enem zamiku izgubi (test loči staro od novega)`, izg > 0, `izgubljenih ${izg} od ${Z.length}, največji skok ${Math.max(...st.map(x => x.skok)).toFixed(2)} m`);
  const o1 = Object.assign(o(0.3), { cv: 1 });
  check(`${ime.replace(', 8 zamikov', '')}: Simulacija enaka kot brez modula`, tek(C, o1).odtis === tek(BREZ.Core, o1).odtis);
}
// E) fizika Nova (Trki M5, 3. stopnja): ograja pločevino mečka po korakih, zato je vogal med sunkom za njeno črto in gre ven počasi (zNov, zMem v Core,
// crta v modulu). Prva različica je avto ob strmem začetku ograje za vso zaostalo globino prestavila v enem koraku (21 do 138 cm, pregled 3. stopnje);
// zdaj gre takoj ven samo globina, ki je prišla v tem koraku, ostanek po delih (do 3 cm v koraku). Vse zgoraj je Klasična, ki mehkega stika nima.
for (const [tid, side, dir, kmh] of [['montreal', -1, 1, 60], ['montreal', -1, 1, 120], ['montreal', -1, 1, 200], ['montreal', -1, -1, 120], ['montreal', -1, -1, 200], ['bathurst', 1, 1, 70], ['bathurst', 1, 1, 120], ['sosnova-zobje', -1, 1, 120]]) {
  const r = tek(C, { tid, cv: 6, kmh, phys: 'nova', kje: predStrmino(side, dir) });
  check(`nova fizika, ${tid}, ${side > 0 ? 'desna' : 'leva'} ograja, vožnja ${dir > 0 ? 'naprej' : 'v obratni smeri'}, ${kmh} km/h: udarec s škodo, brez skoka`, r.hit > 0.35 * kmh / 3.6 && r.dmg > 0.01 && r.skok < 0.04 && r.kmh < 30, f(r));
}
for (const [tid, od] of [['spa', -0.6], ['spa', 0.6], ['bathurst', 0]]) {
  const r = tek(C, { tid, cv: 6, kmh: 120, phys: 'nova', kje: predNosom(od) });
  check(`nova fizika, ${tid}, nos zidu boksov, sredina avta ${od.toFixed(1)} m od črte zidu: čelni udarec s škodo, brez skoka`, r.hit > 15 && r.dmg > 0.02 && r.skok < 0.02 && r.kmh < 30, f(r));
}
{ // nosova zidu boksov sta natanko tam, kjer se odprtina konča
  const T = new C.Track(C.TRACKS.find(d => d.id === 'spa')), G = CELO.nosova(T), J = T.pitJ();
  const gap = (d) => { const p = T.pitAt(T.startS + d); return !p || !!p.gap; };
  check('nosova (Spa): na vhodu in izhodu, do pol metra od pitJ', !!G && Math.abs(G[0] - J.ga) <= 0.5 && Math.abs(G[1] - J.gb) <= 0.5, G ? `${G[0].toFixed(3)} (${J.ga}), ${G[1].toFixed(3)} (${J.gb})` : '');
  check('nosova (Spa): tik pred nosom odprtina, tik za njim zid', !!G && gap(G[0] - 0.001) && !gap(G[0] + 0.001) && gap(G[1] + 0.001) && !gap(G[1] - 0.001));
  check('nosova: proga brez boksov nima nosu', CELO.nosova(new C.Track(C.TRACKS.find(d => d.id === 'sosnova-zobje'))) === null);
}

// zagozdenje ob strmem začetku ograje (pregled #2169/#2171): avto, ki na strmi črti sloni, ni udarec. Z mesta, poln plin in volan v ograjo 6 s,
// nato poln plin in volan naravnost 6 s. Prej (prava normala pri vsaki hitrosti) je obtičal pri 0,2 do 2 km/h, tudi z volanom naravnost.
{ const out = [0, 0, 0, 0, 0, 0, 0], KV = CELO.K, k = -1.5, pen = 0.3, l = Math.sqrt(1 + k * k);
  const trk = { N: 8, ds: 2, open: false, br: [10, 10, 10, 10 + 2 * k, 10 + 2 * k, 10, 10, 10], bl: [10, 10, 10, 10, 10, 10, 10, 10] }, q = { a: 2, d: 9 + pen, br: 9, bl: 10, nx: 0, nz: 1, tx: 1, tz: 0 };
  const sv = (u) => CELO.strmina({ vx: -u * k / l, vz: u / l, w: 0 }, trk, 0, q, 0, 0, pen, 0, -1, out);   // (vogal gre v črto s hitrostjo u po njeni normali)
  check('strmina: avto, ki na strmi črti sloni (pod K.v0), dobi prečni odriv kot doslej', sv(0) === 0 && sv(KV.v0 - 1e-9) === 0 && sv(-3) === 0);
  const je = sv((KV.v0 + KV.v1) / 2), tx = out[0], g = out[2];
  check('strmina: med K.v0 in K.v1 je normala med prečno in pravo, odriv še vedno natanko do črte', je === 1 && tx < -0.05 && tx > k / l + 0.05 && Math.abs((q.d + g * out[1]) - (9 + k * g * out[0])) < 1e-12, `vzdolžni del ${tx.toFixed(3)} (prava ${(k / l).toFixed(3)})`);
  check('strmina: nad K.v1 prava normala (udarec)', sv(KV.v1) === 1 && Math.abs(out[0] - k / l) < 1e-12 && sv(30) === 1 && Math.abs(out[0] - k / l) < 1e-12);
  const izvlek = (K, cv) => { Math.random = SIM.seeded(20261223); K.setTest({ cv });
    const T = new K.Track(K.TRACKS.find(d => d.id === 'bathurst')), race = new K.Race(T, { numAI: 0, playerGrid: 1, laps: 99, playerModel: K.MODELS.find(m => m.id === 'rally'), assist: 2, seed: 9, difficulty: 1, damage: 2 });
    race.start();
    const c = race.player, v = najstrmejsi(T, 1, -1, true).i + 1, P = naProgi(T, c, v + 3, 1, T.br[v + 3] - 2, -1);   // (desna ograja, obratna smer, brez peska, iz katerega avto z mesta ne spelje; 3 vzorce pred začetkom najstrmejšega odseka, bok 2 m od ograje)
    c.place(P.x, P.z, P.h); c.locked = false; c.steer = 0; c.inSteer = c.inThr = c.inBrk = c.inHand = 0; c.digitalSteer = true; c.vx = c.vz = 0; c.gear = 1; T.query(c.x, c.z, -1, c.q);
    let skok = 0, dotik = 0, najv = 0, cez = 0, x6 = 0, z6 = 0, kmh6 = 0;
    for (let i = 0; i < 12 * 120; i++) { c.inThr = 1; c.inSteer = i < 6 * 120 ? -1 : 0; c.inBrk = 0;
      if (i === 6 * 120) { x6 = c.x; z6 = c.z; kmh6 = Math.hypot(c.vx, c.vz) * 3.6; }
      const x = c.x, z = c.z, sp = Math.hypot(c.vx, c.vz);
      c.wallX = NaN; race.step(DT);
      skok = Math.max(skok, Math.hypot(c.x - x, c.z - z) - sp * DT); if (!Number.isNaN(c.wallX)) { dotik++; najv = Math.max(najv, Math.hypot(c.vx, c.vz) * 3.6); }
      if (c.q.d > c.q.br) cez++;
      c.hitWall = 0; c.hitCar = 0; c.fxWall = 0; }
    return { skok, dotik, najv, cez, kmh6, kmh: Math.hypot(c.vx, c.vz) * 3.6, pot: Math.hypot(c.x - x6, c.z - z6), naklon: najstrmejsi(T, 1, -1, true).k }; };
  const ime = 'bathurst, desna ograja v obratni smeri, z mesta ob strmem začetku, plin in volan v ograjo, nato naravnost';
  const r = izvlek(C, 6), v0 = KV.v0, v1 = KV.v1; KV.v0 = -2; KV.v1 = -1; const st = izvlek(C, 6); KV.v0 = v0; KV.v1 = v1;
  check(`${ime}: Realistična, avto se z volanom naravnost izvleče`, r.dotik > 600 && r.kmh > 4 && r.pot > 5, `naklon ${r.naklon.toFixed(2)}, po 6 s ${r.kmh6.toFixed(1)} km/h, po 12 s ${r.kmh.toFixed(1)} km/h, pot ${r.pot.toFixed(1)} m`);
  check(`${ime}: počasi, brez skoka in ne skozi ograjo`, r.najv < 30 && r.skok < 0.05 && r.cez === 0, `v dotiku največ ${r.najv.toFixed(1)} km/h, največji skok ${(100 * r.skok).toFixed(0)} cm, korakov s sredino čez črto ${r.cez}`);
  check(`${ime}: s pravo normalo pri vsaki hitrosti (prej) obtiči (test loči staro od novega)`, st.kmh < 2 && st.pot < 2, `po 12 s ${st.kmh.toFixed(1)} km/h, pot ${st.pot.toFixed(1)} m`);
  check(`${ime}: Simulacija enaka kot brez modula`, JSON.stringify(izvlek(C, 1)) === JSON.stringify(izvlek(BREZ.Core, 1)));
}

const n = checks.length, bad = checks.filter(c => !c).length;
console.log(`\n${bad ? 'FAIL' : 'OK'}: ${n - bad}/${n} checks`);
process.exit(bad ? 1 : 0);
