// Trki C, c11 (#1627): sporočilo o trku med dvema telefonoma v dirki po spletu (js/trki/splet.js: poslji, sprejmi, potrjen, kopija;
// js/game.js: netFrame, onNet 'hit' in 'hok', netPlace). Dva navidezna telefona, vsak s svojo dirko jedra in svojim avtom; prijateljev avto
// postavlja netPlace iz js/game.js (izrezan kot besedilo, nespremenjen) iz stanj, ki pridejo po navidezni žici z zakasnitvijo in izgubo.
// Preverja: udarec se vzame največ enkrat; izgubljeno, podvojeno, zakasnjeno ali pokvarjeno sporočilo in telefon, ki sporočil ne pozna,
// dirke ne pokvarijo; vrednosti iz sporočila so omejene; Simulacija po spletu ostane do zadnje števke enaka.
// Po pregledu c11 (PR #2167): en dotik da natanko en udarec prave velikosti tudi pri zakasnitvi 300 in 400 ms in izgubi 10 % (staro stanje
// prijateljevega avta, zapora do potrditve); ponarejena hitrost približevanja v sporočilu je omejena z znano hitrostjo med avtoma.
// Po ponovnem pregledu c11: več udarcev z različnimi številkami naenkrat da skupaj največ toliko kot en udarec (vsota sunkov para v oknu);
// lažna hitrost v stanju prijateljevega avta šteje največ do največje hitrosti njegovega avta.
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

// 1. zakasnitev 50, 150, 300, 400 ms v eno smer, brez izgube: natanko en udarec, drugi telefon ga vzame enkrat, oba dobita svoj delež
// (brez spleta -11,7 / +11,7 km/h; meja 6 do 16 km/h za vsak avto). Pri 300 ms je odgovor drugega telefona na poti 0,6 s (zapora mora
// držati do potrditve, sicer drugi udarec), pri 400 ms je prijateljevo stanje starejše od 350 ms (netPlace ga ustavi: brez zadnje znane
// hitrosti en sam prevelik udarec, kot v stoječ avto, ali nobenega)
const DV_MIN = 6, DV_MAX = 16;
for (const lat of [50, 150, 300, 400]) {
  for (const [ime, sc] of [['odloča zadnji', ZADAJ], ['odloča sprednji', SPREDAJ]]) {
    const m = tek({ cv: 6, sc, lat }), hi = sc.a[2] === 100 ? 'a' : 'b', lo = hi === 'a' ? 'b' : 'a', dh = m[hi] - prosto.a, dl = m[lo] - prosto.b;
    check(`Realistična, ${lat} ms, od zadaj 100 v 80 km/h (${ime}): vsak udarec vzet natanko enkrat, oba avta svoj delež`,
      m.A.odlocil === 1 && m.B.odlocil === 0 && m.B.sprejel === 1 && m.A.potrdil === 1 && m.caka === 0 && m.cela && dh < -DV_MIN && dh > -DV_MAX && dl > DV_MIN && dl < DV_MAX && Math.abs(dh + dl) < 4 && m.A.P.dmg > 0 && m.B.P.dmg > 0,
      `zadnji ${dh.toFixed(1)} km/h, sprednji +${dl.toFixed(1)} km/h (proti kotaljenju; brez spleta -11,7 / +11,7); udarcev ${m.A.odlocil}, vzetih ${m.B.sprejel}, dvojnikov ${m.B.dvojnik}, poslanih ${m.A.poslal}`);
  }
  const m = tek({ cv: 6, sc: CELNO, lat });
  check(`Realistična, ${lat} ms, čelno 60 + 60 km/h: vsak udarec vzet natanko enkrat, oba skoraj ustavljena`,
    m.A.odlocil === 1 && m.B.sprejel === 1 && m.caka === 0 && m.cela && Math.abs(m.a) < 15 && Math.abs(m.b) < 15,
    `${m.a.toFixed(1)} / ${m.b.toFixed(1)} km/h; udarcev ${m.A.odlocil}, vzetih ${m.B.sprejel}, dvojnikov ${m.B.dvojnik}`);
}

// 2. izguba 10 % vseh sporočil (stanja, udarci, potrditve), 20 semen na zakasnitev: vsak dotik natanko en udarec, vzet natanko enkrat
// (izgubljen pride s ponovitvijo), vsak avto svoj delež v mejah 6 do 16 km/h. Pred popravki po pregledu je šlo tu skozi do 5 udarcev na
// dotik in do +-45 km/h (meji »nad 40« in »pod 140 km/h«)
for (const lat of [50, 150, 300]) {
  let odl = 0, vzel = 0, dvoj = 0, izg = 0, vse = 0, slabi = 0, najDh = 0, najDl = 0, najN = 0;
  for (let seme = 1; seme <= 20; seme++) {
    const m = tek({ cv: 6, sc: seme % 2 ? ZADAJ : SPREDAJ, lat, izguba: 0.1, seme: seme * 101 }), hi = seme % 2 ? 'a' : 'b', lo = seme % 2 ? 'b' : 'a', dh = m[hi] - prosto.a, dl = m[lo] - prosto.b;
    odl += m.A.odlocil; vzel += m.B.sprejel; dvoj += m.B.dvojnik; izg += m.stat.izgubljeno; vse += m.stat.poslano;
    najDh = Math.min(najDh, dh); najDl = Math.max(najDl, dl); najN = Math.max(najN, m.A.odlocil);
    if (!(m.cela && m.A.odlocil === 1 && m.B.sprejel === 1 && m.B.odlocil === 0 && m.caka === 0 && dh < -DV_MIN && dh > -DV_MAX && dl > DV_MIN && dl < DV_MAX)) slabi++;
  }
  check(`Realistična, ${lat} ms, izguba 10 % (20 tekov): vsak dotik natanko en udarec, vzet enkrat, vsak avto svoj delež (${DV_MIN} do ${DV_MAX} km/h)`, slabi === 0 && izg > vse * 0.05,
    `tekov zunaj meja ${slabi}; udarcev ${odl} (največ ${najN} na dotik), vzetih ${vzel}, dvojnikov zavrnjenih ${dvoj}; izgubljenih sporočil ${izg} od ${vse}; največ zadnji ${najDh.toFixed(1)}, sprednji +${najDl.toFixed(1)} km/h`);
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
  check('preveliki sunek, točka zunaj avta, varovalo nad 1, hitrost nad mejo: omejeno', u && Math.abs(Math.hypot(u.Px, u.Pz) - TS.P_NA_MV * masa * 10) < 1e-6 && Math.hypot(u.rx, u.rz) <= Math.hypot(P.m.len, P.m.wid) * 0.5 + TS.ROB_M + 1e-9 && u.kMin === 1 && u2 && Math.abs(u2.vn - (TS.VN_REZ_K * 20 + TS.VN_REZ)) < 0.5 && u2.kMin === 0 && Math.hypot(u2.Px, u2.Pz) === 3000,   // (hitrost nad mejo: do znane hitrosti med avtoma, 20 m/s, z rezervo)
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
  // ponarejena hitrost približevanja (pregled c11): avta 14 m narazen, oba 72 km/h v isto smer (med njima 0 m/s). Sporočilo z vn 5, 30,
  // 200 m/s in ogromnim sunkom: hitrost avta se spremeni največ za P_NA_MV krat rezervo (prej +54, +324, +2145 km/h)
  { const meja = TS.P_NA_MV * (TS.VN_REZ_K * 0.2 + TS.VN_REZ), izidi = [];
    for (const vn of [5, 30, 200]) {
      const q = mk(), A = q.player, G = q.remote, c = Math.cos(A.h), d = Math.sin(A.h);
      G.x = A.x - c * 14; G.z = A.z - d * 14; G.h = A.h; G.vx = A.vx = c * 20; G.vz = A.vz = d * 20; G.w = A.w = 0;
      const v0 = Math.hypot(A.vx, A.vz), ok = TS.sprejmi(q, dober({ px: c * 1e9, pz: d * 1e9, vn }), 1000, A, G); q.step(DT);
      izidi.push({ vn, ok, dv: Math.hypot(A.vx, A.vz) - v0, cela: cela(A) });
    }
    check('ponarejena hitrost približevanja (avta 14 m narazen, oba 72 km/h; vn 5, 30, 200 m/s): omejena z znano hitrostjo med avtoma', izidi.every(x => x.ok === 1 && x.cela && x.dv <= meja + 0.3),
      izidi.map(x => `vn ${x.vn}: +${(x.dv * 3.6).toFixed(1)} km/h`).join(', ') + ` (meja +${(meja * 3.6).toFixed(1)} km/h)`); }
  // več udarcev z različnimi številkami (ponovni pregled c11): ista avta, 5 in 100 sporočil naenkrat (k 1 do N, vn 200 m/s, ogromen sunek).
  // Vsota vseh je omejena kot en udarec (prej se je meja enega udarca seštela: +119 in +761 km/h). Enako, če pridejo po eno na korak
  // dirke (0,4 s, znotraj enega okna ZAPORA_S); v 1,4 s (tri okna) največ trikrat toliko
  { const meja = TS.P_NA_MV * (TS.VN_REZ_K * 0.2 + TS.VN_REZ), izidi = [];
    const tekK = (N, naKorak, opis) => { const q = mk(), A = q.player, G = q.remote, c = Math.cos(A.h), d = Math.sin(A.h); let vzetih = 0, dv = 0, cel = true;
      const postavi = () => { G.x = A.x - c * 14; G.z = A.z - d * 14; G.h = A.h; G.vx = c * 20; G.vz = d * 20; G.w = 0; };
      postavi(); A.vx = c * 20; A.vz = d * 20; A.w = 0;
      for (let k = 1; k <= N;) { const v0 = Math.hypot(A.vx, A.vz);
        for (let i = 0; i < (naKorak ? 1 : N); i++, k++) if (TS.sprejmi(q, dober({ k, px: c * 1e9, pz: d * 1e9, vn: 200, at: 1000 + k }), 1000 + k, A, G) === 1) vzetih++;
        q.step(DT); dv += Math.max(0, Math.hypot(A.vx, A.vz) - v0); cel = cel && cela(A); postavi(); }
      izidi.push({ opis, vzetih, dv, cel }); return dv; };
    const a = tekK(5), b = tekK(100), n4 = Math.round(0.4 / DT), n14 = Math.round(1.4 / DT), e = tekK(n4, true), f = tekK(n14, true);
    izidi[0].opis = '5 naenkrat'; izidi[1].opis = '100 naenkrat'; izidi[2].opis = `${n4} v 0,4 s`; izidi[3].opis = `${n14} v 1,4 s`;
    check('več udarcev z različnimi številkami (5 in 100 naenkrat, po eden na korak 0,4 in 1,4 s; vn 200 m/s): vsota omejena kot en udarec', izidi.every(x => x.cel && x.vzetih >= 1) && a <= meja + 0.3 && b <= meja + 0.3 && e <= meja + 0.3 && f <= 3 * meja + 0.3,
      izidi.map(x => `${x.opis}: vzetih ${x.vzetih}, +${(x.dv * 3.6).toFixed(1)} km/h`).join('; ') + ` (meja okna +${(meja * 3.6).toFixed(1)} km/h)`); }
  // lažna hitrost v stanju prijateljevega avta (ponovni pregled c11): stanje pravi 300 m/s (1080 km/h) nasproti in vrtenje 500 rad/s, nato en
  // udarec z vn 200 m/s. Njegova hitrost šteje največ do največje hitrosti njegovega avta (vNaj), vrtenje do W_NAJ (prej +2130 km/h)
  { const izid = (kako) => { const q = mk(), A = q.player, G = q.remote, c = Math.cos(A.h), d = Math.sin(A.h);
      G.x = A.x - c * 14; G.z = A.z - d * 14; G.h = A.h; A.vx = c * 20; A.vz = d * 20; A.w = 0;
      if (kako === 'st') { G.vx = G.vz = G.w = 0; TS.zamik(G, 0.1, { vx: -c * 300, vz: -d * 300, w: 500 }, 100); } else { G.vx = -c * 300; G.vz = -d * 300; G.w = 500; }
      const v0x = A.vx, v0z = A.vz, ok = TS.sprejmi(q, dober({ px: c * 1e9, pz: d * 1e9, vn: 200 }), 1000, A, G); q.step(DT);
      return { kako, ok, dv: Math.hypot(A.vx - v0x, A.vz - v0z), cel: cela(A), G }; };
    const izidi = [izid('avto'), izid('st')], G = izidi[0].G, ml = masa, mt = G.m.mass + (G.fuelKg || 0), rt = Math.hypot(G.m.len, G.m.wid) * 0.5;
    const vVrh = G.m.redline * Math.PI / 30 / (G.m.gears[G.m.gears.length - 1] * G.m.final) * G.m.rw, vN = TS.vNaj ? TS.vNaj(G) : vVrh * 1.15;   // (brez vNaj: stara koda, meja po isti formuli)
    const meja = TS.P_NA_MV * mt / (ml + mt) * Math.min(TS.VN_MAX, TS.VN_REZ_K * (20 + vN + (TS.W_NAJ || 10) * rt) + TS.VN_REZ);
    const vsi = C.MODELS.map(m => TS.vNaj ? TS.vNaj({ m }) : NaN);
    check('lažna hitrost v stanju prijateljevega avta (300 m/s nasproti, vrtenje 500 rad/s; en udarec z vn 200 m/s): šteje največ največja hitrost njegovega avta', izidi.every(x => x.ok === 1 && x.cel && x.dv <= meja + 0.3) && vN >= vVrh && vN <= vVrh * 1.2 && vsi.every(v => v > 30 && v <= TS.VN_MAX / 2),
      izidi.map(x => `${x.kako === 'st' ? 'iz stanja' : 'na avtu'}: +${(x.dv * 3.6).toFixed(1)} km/h`).join(', ') + ` (meja +${(meja * 3.6).toFixed(1)} km/h; največja hitrost avta ${(vVrh * 3.6).toFixed(0)} km/h, šteje do ${(vN * 3.6).toFixed(0)} km/h)`); }
  // ... prava hitrost gre skozi neomejena, tudi ko ponovljena pošiljka pride po udarcu (znana hitrost med avtoma je medtem padla: okno)
  { const q = mk(), A = q.player, G = q.remote; q.step(DT);   // (pred: 20 m/s med avtoma zabeleženo)
    A.vx = G.vx; A.vz = G.vz; for (let k = 0; k < 0.6 / DT; k++) { G.x = A.x - Math.cos(A.h) * 4.4; G.z = A.z - Math.sin(A.h) * 4.4; q.step(DT); }
    const u = TS.beri(dober({ vn: 18 }), 1000, A, G); G.x -= 30; for (let k = 0; k < 2 / DT; k++) q.step(DT);
    G.x = A.x - Math.cos(A.h) * 4.4; G.z = A.z - Math.sin(A.h) * 4.4; const u2 = TS.beri(dober({ vn: 18 }), 1000, A, G);
    check('prava hitrost približevanja (18 od znanih 20 m/s) ostane, tudi 0,6 s po udarcu; po 2 s brez dotika velja sedanja', u && u.vn === 18 && u2 && u2.vn < 18, u && u2 && !u.star && !u2.star ? `takoj ${u.vn.toFixed(1)} m/s, po 2 s ${u2.vn.toFixed(1)} m/s` : 'ni prebrano'); }
  // staro stanje prijateljevega avta (pregled c11): netPlace ga ustavi, za trk pa vozi z zadnjo znano hitrostjo, dokler stanje ni starejše
  // od STAR_MS. Oba 72 km/h, prijateljev tik spredaj: z znano hitrostjo ni udarca, s stanjem nad STAR_MS je udarec kot v stoječ avto
  { const izid = (starMs) => { const q = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, phys: 'cs', playerModel: C.MODELS[0], seed: 3, remote: [{ id: 'p2', model: C.MODELS[0], num: 2, name: 'X', grid: 2 }] });
      q.start(); const A = q.player, G = q.remote, c = Math.cos(A.h), d = Math.sin(A.h), gap = A.circles[2] - G.circles[0] + A.rad + G.rad - 0.25;
      G.x = A.x + c * gap; G.z = A.z + d * gap; G.h = A.h; G.vx = G.vz = G.w = 0; A.vx = c * 20; A.vz = d * 20;
      TS.zamik(G, 0, { vx: c * 20, vz: d * 20, w: 0 }, starMs); q.step(DT);
      return { n: TS.oddaj(q).length, stoji: G.vx === 0 && G.vz === 0 }; };
    const a = izid(400), b = izid(TS.STAR_MS + 200);
    check('staro stanje prijateljevega avta (400 ms): za trk zadnja znana hitrost (ni udarca v »stoječ« avto), avto ostane ustavljen; nad STAR_MS stoji tudi za trk', a.n === 0 && a.stoji && b.n === 1 && b.stoji, `udarcev pri 400 ms ${a.n}, pri ${TS.STAR_MS + 200} ms ${b.n}`); }
  // zapora do potrditve (pregled c11): avta se ves čas dotikata in približujeta. Brez potrditve noben nov udarec do STAR_MS (prej po
  // ZAPORA_S 0,5 s); po potrditvi nov šele po zamiku prijateljevega avta in LOCI_S; udarec brez pošiljanja (oddaj) kot prej po ZAPORA_S
  { const tek2 = (posilja, potrdiPri) => { const q = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, phys: 'cs', playerModel: C.MODELS[0], seed: 3, remote: [{ id: 'p2', model: C.MODELS[0], num: 2, name: 'X', grid: 2 }] });
      q.start(); const A = q.player, G = q.remote, x0 = A.x, z0 = A.z, h0 = A.h, c = Math.cos(h0), d = Math.sin(h0), gap = A.circles[2] - G.circles[0] + A.rad + G.rad - 0.25, casi = []; let cakal = null;
      TS.zamik(G, 0.1);
      for (let k = 0; k < 2.6 / DT; k++) {
        A.x = A.px = x0; A.z = A.pz = z0; A.h = A.ph = h0; A.w = 0; A.vx = c * 12; A.vz = d * 12; G.x = x0 + c * gap; G.z = z0 + d * gap; G.h = h0; G.vx = G.vz = G.w = 0;
        q.step(DT); const ms = Math.round(5000 + k * DT * 1000);
        if (!posilja) { if (TS.oddaj(q).length) casi.push(ms - 5000); continue; }
        for (const h of TS.poslji(q, ms)) if (h.at === ms) { casi.push(ms - 5000); cakal = h; }
        if (potrdiPri != null && cakal && ms - cakal.at >= potrdiPri) { TS.potrjen(q, { k: cakal.k, od: 1, za: 2 }, 'p2'); cakal = null; }
      }
      return casi; };
    const brez = tek2(true, null), s = tek2(true, 600), star = tek2(false);
    const okBrez = brez.length >= 2 && brez[1] - brez[0] >= TS.STAR_MS, okS = s.length >= 2 && s[1] - s[0] >= 600 + (0.1 + TS.LOCI_S) * 1000 - 20 && s[1] - s[0] < TS.STAR_MS, okStar = star.length >= 2 && Math.abs(star[1] - star[0] - TS.ZAPORA_S * 1000) < 30;
    check('zapora do potrditve: brez potrditve nov udarec šele po STAR_MS, s potrditvijo po 600 ms šele po zamiku in LOCI_S; brez pošiljanja kot prej po ZAPORA_S', okBrez && okS && okStar,
      `udarci (ms) brez potrditve ${brez.join(' ')}; potrditev po 600 ms: ${s.join(' ')}; brez pošiljanja: ${star.join(' ')}`); }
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
