// Trki C, c11 (#1627): sporočilo o trku med dvema telefonoma v dirki po spletu (js/trki/splet.js: poslji, sprejmi, potrjen, kopija;
// js/game.js: netFrame, onNet 'hit' in 'hok', netPlace). Dva navidezna telefona, vsak s svojo dirko jedra in svojim avtom; prijateljev avto
// postavlja netPlace iz js/game.js (izrezan kot besedilo, nespremenjen) iz stanj, ki pridejo po navidezni žici z zakasnitvijo in izgubo.
// Preverja: udarec se vzame največ enkrat; izgubljeno, podvojeno, zakasnjeno ali pokvarjeno sporočilo in telefon, ki sporočil ne pozna,
// dirke ne pokvarijo; vrednosti iz sporočila so omejene; Simulacija po spletu ostane do zadnje števke enaka.
//   node tests/splet-sporocilo.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore(), TS = C.TRKI_SPLET;
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
Math.random = seeded(21);
const T = new C.Track(C.TRACKS.find(d => d.id === 'jezero'));
const GAME = fs.readFileSync(path.join(__dirname, '..', 'js', 'game.js'), 'utf8');

// netPlace, kot ga ima js/game.js; brezZamika: brez vrstice c11 (zamik za jedro trka), za primerjavo Simulacije
function netPlaceOf(brezZamika) {
  const a = GAME.indexOf('function netPlace(c, B, now, lag) {'); let d = 0, b = -1;
  for (let i = GAME.indexOf('{', a); i < GAME.length; i++) { if (GAME[i] === '{') d++; else if (GAME[i] === '}' && --d === 0) { b = i + 1; break; } }
  let src = GAME.slice(a, b);
  if (brezZamika) src = src.split('\n').filter(l => !l.includes('TRKI_SPLET')).join('\n');
  return new Function('Core', 'track', src + '\nreturn netPlace;')(C, T);
}
const netPlace = netPlaceOf(false), netPlaceStar = netPlaceOf(true);
// stanje avta, kot ga pošlje netFrame (polja, ki jih bere netPlace, enako zaokrožena)
const r2 = (v) => Math.round((v || 0) * 100) / 100, r3 = (v) => Math.round((v || 0) * 1000) / 1000;
const stanjeOf = (P, now) => ({ t: 'st', k: Math.round(now), x: r2(P.x), z: r2(P.z), y: r2(P.y), h: r3(P.h), vx: r2(P.vx), vz: r2(P.vz), vy: r2(P.vy), w: r3(P.w), vl: r2(P.vl), a: r2(P.air), d: r3(P.delta), b: r2(P.inBrk), hb: r2(P.inHand), th: r2(P.inThr),
  g: P.gear | 0, rp: Math.round(P.rpm), ax: r2(P.axF), ry: r2(P.roadY), gr: r3(P.gradeNow), bs: r3(P.bankSl), cb: P.onCurb ? 1 : 0, ws: (P.ws || [0, 0, 0, 0]).join(''), lr: r2(P.latR), be: r3(P.beta), sp: r2(P.spin), lk: P.lock ? 1 : 0, sf: r2(P.slipF), di: r2(P.dist), lp: P.lap | 0, pg: P.pitG ? 1 : 0 });
const kmh = (c) => Math.hypot(c.vx, c.vz) * 3.6, cela = (c) => ['x', 'z', 'y', 'h', 'vx', 'vz', 'vy', 'w'].every(k => Number.isFinite(c[k]));
const LAG = 100, IV = 50, OKVIR = 2;   // (kot js/game.js: prijatelj 100 ms v preteklosti, stanje vsakih 50 ms; okvir = 2 koraka dirke)

// En tek dveh telefonov. o: cv (6 Realistična, 0 Simulacija), sc: { a: [s, smer, km/h], b }, lat (ms v eno smer), izguba (delež), seme,
// dvojno (vsako sporočilo pride dvakrat), star (telefon B ne pozna sporočil o trku), brez (netPlace brez zamika, nobenega sporočila o trku),
// zica(m, od) -> false: to sporočilo se izgubi (za izbrane primere), trajanje (s)
function tek(o) {
  C.setTest(o.cv ? { cv: o.cv } : {});
  const rnd = seeded(o.seme || 7), lat = o.lat || 0, place = o.brez ? netPlaceStar : netPlace;
  const telefon = (me, it) => { const race = new C.Race(T, { numAI: 0, playerGrid: me, laps: 1, phys: 'cs', playerModel: C.MODELS[0], seed: 3, remote: [{ id: 'p' + it, model: C.MODELS[0], num: it, name: 'X', grid: it }] });
    return { ime: 'p' + me, drugi: 'p' + it, race, P: race.player, F: race.remote, buf: [], zadnjiSt: -1e9, odlocil: 0, sprejel: 0, dvojnik: 0, zavrnil: 0, poslal: 0, potrdil: 0 }; };
  const A = telefon(1, 2), B = telefon(2, 1), oba = [A, B]; A.race.start(); B.race.start();
  for (let k = 0; k < 8 / DT && (A.P.locked || B.P.locked); k++) { A.race.step(DT); B.race.step(DT); }
  const i0 = T.idx(60), put = (c, s, dir, sp) => { const i = T.idx(60 + s), tx = T.tx[i] * dir, tz = T.tz[i] * dir; c.x = c.px = T.px[i]; c.z = c.pz = T.pz[i]; c.h = c.ph = Math.atan2(tz, tx); c.vx = tx * sp; c.vz = tz * sp; c.w = 0; c.vl = sp; T.query(c.x, c.z, -1, c.q); };
  put(A.P, o.sc.a[0], o.sc.a[1], o.sc.a[2] / 3.6); put(B.P, o.sc.b[0], o.sc.b[1], o.sc.b[2] / 3.6);
  const zica = [], stat = { poslano: 0, izgubljeno: 0 };
  const poslji = (od, m, now) => {
    stat.poslano++;
    if ((o.zica && o.zica(m, od) === false) || (o.izguba && rnd() < o.izguba)) { stat.izgubljeno++; return; }
    const za = od === A ? B : A, kopija = JSON.parse(JSON.stringify(m));   // (po žici gre besedilo)
    zica.push({ at: now + lat, za, m: kopija }); if (o.dvojno) zica.push({ at: now + lat + 20, za, m: JSON.parse(JSON.stringify(m)) });
  };
  // pred začetkom: stanja iz preteklosti, kot da telefona že vozita (avto nazaj po svoji hitrosti)
  for (const X of oba) for (let k = -(lat + 250); k < 0; k += IV) { const m = stanjeOf(X.P, k); m.x = r2(X.P.x + X.P.vx * k / 1000); m.z = r2(X.P.z + X.P.vz * k / 1000); zica.push({ at: k + lat, za: X === A ? B : A, m }); }
  const okvirjev = Math.round((o.trajanje || 2.5) / DT / OKVIR); let prvi = null, tujeSporocilo = 0;
  for (let f = 0; f < okvirjev; f++) {
    const now = f * OKVIR * DT * 1000;
    // onNet: kar je prišlo po žici
    for (let i = 0; i < zica.length;) { const w = zica[i]; if (w.at > now) { i++; continue; } zica.splice(i, 1); const X = w.za, m = w.m;
      if (m.t === 'st') { X.buf.push(m); X.buf.sort((p, q) => p.k - q.k); if (X.buf.length > 40) X.buf.shift(); }
      else if (X === B && o.star) tujeSporocilo++;   // (starejša različica igre: neznano sporočilo preskoči)
      else if (m.t === 'hit') { const r = TS.sprejmi(X.race, m, now, X.P, X.F); if (r === 1) X.sprejel++; else if (r === 2) X.dvojnik++; else X.zavrnil++; if (r) poslji(X, { t: 'hok', k: m.k, od: m.od, za: m.za }, now); }
      else if (m.t === 'hok') { if (TS.potrjen(X.race, m, X.drugi)) X.potrdil++; } }
    const va = kmh(A.P), vb = kmh(B.P);
    for (const X of oba) for (const c of [X.P]) { c.inThr = 0; c.inBrk = 0; c.inSteer = 0; }
    for (let s = 0; s < OKVIR; s++) { A.race.step(DT); B.race.step(DT); }
    if (prvi == null && (Math.abs(kmh(A.P) - va) > 0.5 || Math.abs(kmh(B.P) - vb) > 0.5)) prvi = now;
    // netFrame: svoje stanje, udarci za drugi telefon (novi in nepotrjeni), prijateljev avto na svoje mesto
    for (const X of oba) {
      if (now - X.zadnjiSt >= IV) { X.zadnjiSt = now; poslji(X, stanjeOf(X.P, now), now); }
      if (o.cv === 6 && !o.brez && !(X === B && o.star)) for (const h of TS.poslji(X.race, now)) { if (h.at === Math.round(now)) X.odlocil++; X.poslal++; poslji(X, h, now); }
      else if (o.brez) X.odlocil += TS.oddaj(X.race).length;
      if (X.buf.length) place(X.F, X.buf, now, LAG);
    }
  }
  const al = (c) => (c.vx * T.tx[i0] + c.vz * T.tz[i0]) * 3.6;
  const out = { a: al(A.P), b: al(B.P), A, B, stat, prvi, tujeSporocilo, cela: cela(A.P) && cela(B.P), odtis: JSON.stringify([A.P, B.P].map(c => [c.x, c.z, c.h, c.vx, c.vz, c.w, c.dmg])),
    caka: TS.poslji(A.race, 1e12).length + TS.poslji(B.race, 1e12).length };
  C.setTest({});
  return out;
}

const ZADAJ = { a: [0, 1, 100], b: [8, 1, 80] }, SPREDAJ = { b: [0, 1, 100], a: [8, 1, 80] }, CELNO = { a: [0, 1, 60], b: [16, -1, 60] }, PROSTO = { a: [0, 1, 100], b: [60, 1, 80] };
const prosto = tek({ cv: 6, sc: PROSTO, lat: 50 });   // (brez dotika: kaj avta izgubita s kotaljenjem)
check('brez dotika: nobenega sporočila o trku', prosto.A.poslal + prosto.B.poslal === 0 && prosto.cela, `${prosto.a.toFixed(1)} / ${prosto.b.toFixed(1)} km/h`);

// 1. zakasnitev 50, 150, 300 ms v eno smer, brez izgube: en udarec, drugi telefon ga vzame enkrat, oba dobita svoj delež
for (const lat of [50, 150, 300]) {
  for (const [ime, sc] of [['odloča zadnji', ZADAJ], ['odloča sprednji', SPREDAJ]]) {
    const m = tek({ cv: 6, sc, lat }), hi = sc.a[2] === 100 ? 'a' : 'b', lo = hi === 'a' ? 'b' : 'a', dh = m[hi] - prosto.a, dl = m[lo] - prosto.b;
    check(`Realistična, ${lat} ms, od zadaj 100 v 80 km/h (${ime}): vsak udarec vzet natanko enkrat, oba avta svoj delež`,
      m.A.odlocil >= 1 && m.B.odlocil === 0 && m.B.sprejel === m.A.odlocil && m.A.potrdil === m.A.odlocil && m.caka === 0 && m.cela && dh < -6 && dl > 6 && Math.abs(dh + dl) < 4 && m.A.P.dmg > 0 && m.B.P.dmg > 0,
      `zadnji ${dh.toFixed(1)} km/h, sprednji +${dl.toFixed(1)} km/h (proti kotaljenju; brez spleta -11,7 / +11,7); udarcev ${m.A.odlocil}, vzetih ${m.B.sprejel}, dvojnikov ${m.B.dvojnik}, poslanih ${m.A.poslal}`);
  }
  const m = tek({ cv: 6, sc: CELNO, lat });
  check(`Realistična, ${lat} ms, čelno 60 + 60 km/h: vsak udarec vzet natanko enkrat, oba skoraj ustavljena`,
    m.A.odlocil >= 1 && m.B.sprejel === m.A.odlocil && m.caka === 0 && m.cela && Math.abs(m.a) < 15 && Math.abs(m.b) < 15,
    `${m.a.toFixed(1)} / ${m.b.toFixed(1)} km/h; udarcev ${m.A.odlocil}, vzetih ${m.B.sprejel}, dvojnikov ${m.B.dvojnik}`);
}

// 2. izguba 10 % vseh sporočil (stanja, udarci, potrditve), več semen: nikoli vzet dvakrat, dirka teče; izgubljen udarec pride s ponovitvijo
for (const lat of [50, 150, 300]) {
  let odl = 0, vzel = 0, dvoj = 0, izg = 0, vse = 0, ok = true, najDh = 0, najDl = 0;
  for (let seme = 1; seme <= 12; seme++) {
    const m = tek({ cv: 6, sc: seme % 2 ? ZADAJ : SPREDAJ, lat, izguba: 0.1, seme: seme * 101 }), hi = seme % 2 ? 'a' : 'b', lo = seme % 2 ? 'b' : 'a';
    odl += m.A.odlocil; vzel += m.B.sprejel; dvoj += m.B.dvojnik; izg += m.stat.izgubljeno; vse += m.stat.poslano;
    najDh = Math.min(najDh, m[hi] - prosto.a); najDl = Math.max(najDl, m[lo] - prosto.b);
    if (!(m.cela && m.B.sprejel <= m.A.odlocil && m.B.odlocil === 0 && m.A.odlocil >= 1 && m.caka === 0 && m[hi] > 40 && m[lo] < 140)) ok = false;
  }
  check(`Realistična, ${lat} ms, izguba 10 % (12 tekov): noben udarec vzet dvakrat, dirka teče, hitrosti v mejah`, ok && vzel >= odl - 1 && izg > vse * 0.05,
    `udarcev ${odl}, vzetih ${vzel}, dvojnikov zavrnjenih ${dvoj}; izgubljenih sporočil ${izg} od ${vse}; največ zadnji ${najDh.toFixed(1)}, sprednji +${najDl.toFixed(1)} km/h`);
}

// 3. izbrane izgube: prvi dve pošiljki udarca, vse potrditve, vse pošiljke udarca
{ let i = 0; const m = tek({ cv: 6, sc: ZADAJ, lat: 50, zica: (x) => !(x.t === 'hit' && i++ < 2) });
  check('izgubljeni prvi dve pošiljki udarca: tretja (po 0,6 s) je vzeta, enkrat, tudi če pride za novejšim udarcem', m.A.odlocil >= 1 && m.B.sprejel === m.A.odlocil && m.A.potrdil === m.A.odlocil && m.caka === 0 && m.cela && m.b - prosto.b > 6 && Math.abs((m.a - prosto.a) + (m.b - prosto.b)) < 4,
    `udarcev ${m.A.odlocil}, poslanih ${m.A.poslal}, vzetih ${m.B.sprejel}; zadnji ${(m.a - prosto.a).toFixed(1)} km/h, sprednji +${(m.b - prosto.b).toFixed(1)} km/h`); }
{ const m = tek({ cv: 6, sc: ZADAJ, lat: 50, zica: (x) => x.t !== 'hok' });
  check('izgubljene vse potrditve: udarec vzet enkrat, ponovitve zavrnjene kot dvojniki, po 1 s pošiljatelj neha', m.A.odlocil >= 1 && m.B.sprejel === m.A.odlocil && m.B.dvojnik >= 2 && m.A.poslal <= m.A.odlocil * 4 && m.caka === 0 && m.cela, `poslanih ${m.A.poslal}, vzetih ${m.B.sprejel}, dvojnikov ${m.B.dvojnik}`); }
{ const m = tek({ cv: 6, sc: ZADAJ, lat: 50, zica: (x) => x.t !== 'hit' });
  check('izgubljene vse pošiljke udarca: dirka teče naprej (avta se samo razmakneta), pošiljatelj po 1 s neha', m.A.odlocil >= 1 && m.B.sprejel === 0 && m.caka === 0 && m.cela && Math.abs(m.b - prosto.b) < 3 && m.a < prosto.a - 6, `zadnji ${(m.a - prosto.a).toFixed(1)} km/h, sprednji ${(m.b - prosto.b).toFixed(1)} km/h; poslanih ${m.A.poslal}`); }
// 4. vsako sporočilo pride dvakrat
{ const m = tek({ cv: 6, sc: ZADAJ, lat: 150, dvojno: true });
  check('vsako sporočilo podvojeno: udarec vzet enkrat', m.A.odlocil >= 1 && m.B.sprejel === m.A.odlocil && m.B.dvojnik >= 1 && m.cela && Math.abs((m.a - prosto.a) + (m.b - prosto.b)) < 4, `udarcev ${m.A.odlocil}, vzetih ${m.B.sprejel}, dvojnikov ${m.B.dvojnik}`); }
// 5. telefon s starejšo različico igre (sporočil o trku ne pozna in jih ne pošilja): dirka teče, novi telefon neha pošiljati
{ const m = tek({ cv: 6, sc: ZADAJ, lat: 50, star: true });
  check('drugi telefon sporočil o trku ne pozna: dirka teče, vsak udarec je poslan največ 4-krat (1 s), nato pošiljatelj neha', m.A.odlocil >= 1 && m.tujeSporocilo >= m.A.poslal - 1 && m.A.poslal <= m.A.odlocil * 4 && m.B.poslal === 0 && m.caka === 0 && m.cela, `udarcev ${m.A.odlocil}, poslanih ${m.A.poslal} (vsak največ 4-krat), čakajočih na koncu ${m.caka}`); }

// 6. Simulacija po spletu: nobenega sporočila, vožnja in trk do zadnje števke kot z netPlace brez vrstice c11
for (const [ime, sc] of [['od zadaj', ZADAJ], ['čelno', CELNO]]) {
  const m = tek({ cv: 0, sc, lat: 50 }), s = tek({ cv: 0, sc, lat: 50, brez: true });
  check(`Simulacija po spletu, ${ime}: nobenega sporočila o trku, izid do zadnje števke enak kot brez c11`, m.A.poslal + m.B.poslal === 0 && s.A.odlocil + s.B.odlocil === 0 && m.odtis === s.odtis && m.prvi != null, `prvi dotik pri ${m.prvi == null ? '-' : m.prvi.toFixed(0)} ms`);
}

// 7. vrednosti iz sporočila: preverjene in omejene (beri, sprejmi, kopija)
{
  C.setTest({ cv: 6 });
  const mk = () => { const r = new C.Race(T, { numAI: 0, playerGrid: 2, laps: 1, phys: 'cs', playerModel: C.MODELS[0], seed: 3, remote: [{ id: 'p1', model: C.MODELS[0], num: 1, name: 'X', grid: 1 }] });
    r.start(); for (let k = 0; k < 8 / DT && r.player.locked; k++) r.step(DT);
    const P = r.player, F = r.remote; F.x = P.x - Math.cos(P.h) * 4.4; F.z = P.z - Math.sin(P.h) * 4.4; F.h = P.h; F.vx = F.vz = 0; P.vx = Math.cos(P.h) * 20; P.vz = Math.sin(P.h) * 20; return r; };
  let r = mk(), P = r.player, F = r.remote; const masa = P.m.mass + (P.fuelKg || 0), ch = Math.cos(P.h), sh = Math.sin(P.h);
  const dober = (x) => Object.assign({ t: 'hit', k: 1, od: 1, za: 2, px: ch * 3000, pz: sh * 3000, rx: -ch * 2, rz: -sh * 2, vn: 5, km: 0, at: 1000 }, x);
  const slabi = [null, undefined, 7, 'hit', [], {}, { t: 'hit' }, dober({ k: 0 }), dober({ k: -1 }), dober({ k: 1.5 }), dober({ k: '1' }), dober({ k: 1e9 }), dober({ k: NaN }), dober({ od: 2, za: 1 }), dober({ od: 1, za: 1 }), dober({ od: 3 }), dober({ za: 5 }),
    dober({ od: null }), dober({ px: NaN }), dober({ pz: Infinity }), dober({ rx: '2' }), dober({ rz: null }), dober({ vn: 0 }), dober({ vn: -3 }), dober({ vn: NaN }), dober({ at: NaN }), dober({ at: 'zdaj' }), dober({ px: 1.7e308, pz: 1.7e308 }), dober({ rx: -1.7e308, rz: 1.7e308 }), dober({ t: 'st' })];
  const izidi = slabi.map(m => TS.sprejmi(r, m, 1000, P, F));
  check('pokvarjena sporočila (prazno, napačne vrste, NaN, neskončno, napačen par, k zunaj meja): zavrnjena brez potrditve, nič v vrsti', izidi.every(x => x === 0) && TS.korak(r, 0).length === 0, `${slabi.length} sporočil: ${izidi.join('')}`);
  const stari = [dober({ at: 1000 - TS.STAR_MS - 1 }), dober({ at: 1000 + TS.STAR_MS + 1 }), dober({ at: -1e15 })].map(m => TS.sprejmi(r, m, 1000, P, F));
  F.x += 500; const dalec = TS.sprejmi(r, dober({}), 1000, P, F); F.x -= 500;
  check('prestaro sporočilo, sporočilo iz prihodnosti in udarec avta, ki je daleč stran: potrjeno, ne vzeto', stari.every(x => x === 2) && dalec === 2 && TS.korak(r, 0).length === 0, `${stari.join('')}${dalec}`);
  // preveliki sunek, točka daleč zunaj avta, varovalo nad 1, hitrost nad mejo: omejeno
  const u = TS.beri(dober({ px: ch * 1e9, pz: sh * 1e9, rx: -ch * 500, rz: sh * 800, km: 40, vn: 10 }), 1000, P, F), u2 = TS.beri(dober({ vn: 1e6, km: -3 }), 1000, P, F);
  check('preveliki sunek, točka zunaj avta, varovalo nad 1, hitrost nad mejo: omejeno', u && Math.abs(Math.hypot(u.Px, u.Pz) - TS.P_NA_MV * masa * 10) < 1e-6 && Math.hypot(u.rx, u.rz) <= Math.hypot(P.m.len, P.m.wid) * 0.5 + TS.ROB_M + 1e-9 && u.kMin === 1 && u2 && u2.vn === TS.VN_MAX && u2.kMin === 0 && Math.hypot(u2.Px, u2.Pz) === 3000,
    u ? `sunek ${Math.hypot(u.Px, u.Pz).toFixed(0)} N s (meja ${(TS.P_NA_MV * masa * 10).toFixed(0)}), točka ${Math.hypot(u.rx, u.rz).toFixed(2)} m od sredine` : 'ni prebrano');
  const v0 = Math.hypot(P.vx, P.vz), prvic = TS.sprejmi(r, dober({ px: ch * 1e9, pz: sh * 1e9, vn: 10 }), 1000, P, F), drugic = TS.sprejmi(r, dober({ px: ch * 1e9, pz: sh * 1e9, vn: 10 }), 1010, P, F), starejsi = TS.sprejmi(r, dober({ k: 1 }), 1020, P, F);
  r.step(DT); const dv = Math.hypot(P.vx, P.vz) - v0;
  check('preveliki sunek, vzet v dirki: hitrost avta se spremeni največ za mejo, enkrat (isti in starejši ključ zavrnjena)', prvic === 1 && drugic === 2 && starejsi === 2 && cela(P) && dv > 5 && dv <= TS.P_NA_MV * 10 + 0.5, `+${dv.toFixed(1)} m/s (meja ${(TS.P_NA_MV * 10).toFixed(0)} m/s pri 10 m/s približevanja)`);
  for (let k = 0; k < 1 / DT; k++) r.step(DT);
  check('... in dirka teče naprej', cela(P) && Number.isFinite(r.time) && Math.hypot(P.vx, P.vz) < 60, `${kmh(P).toFixed(0)} km/h po 1 s`);
  // kopija (gostitelj poda naprej): samo znana polja, samo števila
  const k1 = TS.kopija(Object.assign(dober({}), { id: 'lazni', no: 5, to: 'p9', zlo: { a: 1 }, x: 12 })), k2 = TS.kopija({ t: 'hok', k: 3, od: 1, za: 2, px: 9, id: 'x' });
  check('kopija za gostitelja: samo znana polja udarca in potrditve, pokvarjeno null', k1 && Object.keys(k1).sort().join() === 'at,k,km,od,pz,px,rx,rz,t,vn,za'.split(',').sort().join() && k2 && Object.keys(k2).sort().join() === 'k,od,t,za' && slabi.filter(m => TS.kopija(m)).length === 3 && !!TS.kopija(dober({ za: 5 })) && !!TS.kopija(dober({ px: 1.7e308, pz: 1.7e308 })),   // (trije so po obliki veljavni: zavrne jih prejemnik)
    k1 ? Object.keys(k1).join(' ') : 'null');
  // potrditev tujega igralca ali drugega ključa ne ustavi ponavljanja
  r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, phys: 'cs', playerModel: C.MODELS[0], seed: 3, remote: [{ id: 'p2', model: C.MODELS[0], num: 2, name: 'X', grid: 2 }] });
  r.start(); P = r.player; F = r.remote; { const gap = P.circles[2] - F.circles[0] + P.rad + F.rad - 0.25; F.x = P.x + Math.cos(P.h) * gap; F.z = P.z + Math.sin(P.h) * gap; F.h = P.h; F.vx = F.vz = 0; P.vx = Math.cos(P.h) * 12; P.vz = Math.sin(P.h) * 12; }
  r.step(DT);
  const s1 = TS.poslji(r, 5000), s2 = TS.poslji(r, 5100), tuj = TS.potrjen(r, { k: s1[0] && s1[0].k, od: 1, za: 2 }, 'p3'), drugK = TS.potrjen(r, { k: 99, od: 1, za: 2 }, 'p2'), s3 = TS.poslji(r, 5000 + TS.PONOVI_MS),
    pravi = TS.potrjen(r, JSON.parse(JSON.stringify({ k: s1[0] && s1[0].k, od: 1, za: 2 })), 'p2'), s4 = TS.poslji(r, 5000 + 2 * TS.PONOVI_MS);
  check('pošiljatelj: udarec enkrat, ponovitev po PONOVI_MS, potrditev tujega igralca ali drugega ključa ne šteje, prava ustavi', s1.length === 1 && s1[0].t === 'hit' && s1[0].to === 'p2' && s1[0].at === 5000 && s2.length === 0 && !tuj && !drugK && s3.length === 1 && s3[0].k === s1[0].k && s3[0].at === 5000 && pravi && s4.length === 0,
    s1[0] ? `k ${s1[0].k}, za ${s1[0].to}, ${Math.hypot(s1[0].px, s1[0].pz).toFixed(0)} N s pri ${s1[0].vn.toFixed(1)} m/s` : 'ni udarca');
  C.setTest({});
}

// 8. js/game.js: ena konstanta za možnost s kartice, različica sporočil, pot sporočil
{
  const kv = /const NET_KV = ([01]);/.exec(GAME), v = /const NET_V = (\d+);/.exec(GAME);
  check('js/game.js: NET_KV (ena konstanta: 1 Realistična tudi po spletu, 0 kot prej) in nova različica sporočil', kv && kv[1] === '1' && v && +v[1] >= 3 && /const testOf = \(net\) => \{ if \(net\) return NET_KV && mp && mp\.race && mp\.race\.cv === 6 \? \{ cv: 6 \} : \{\};/.test(GAME), `NET_KV ${kv && kv[1]}, NET_V ${v && v[1]}`);
  check('js/game.js: priprava dirke brez cv (starejši gostitelj) da Simulacijo; hit in hok samo v dirki z Realistično', GAME.includes('cv: NET_KV && Core.TRKI_SPLET && m.cv === 6 ? 6 : 0') && GAME.includes("case 'hit': case 'hok': {") && GAME.includes('if (!R || m.no !== R.no || R.cv !== 6 || !Core.TRKI_SPLET || !race) break;'));
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
