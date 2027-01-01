// Trki C, c11 (#1627): sporočilo o trku med dvema telefonoma v dirki po spletu (js/trki/splet.js: poslji, sprejmi, potrjen, kopija;
// js/game.js: netFrame, onNet 'hit' in 'hok', netPlace). Dva navidezna telefona, vsak s svojo dirko jedra in svojim avtom; prijateljev avto
// postavlja netPlace iz js/game.js (izrezan kot besedilo, nespremenjen) iz stanj, ki pridejo po navidezni žici z zakasnitvijo in izgubo.
// Preverja: udarec se vzame največ enkrat; izgubljeno, podvojeno, zakasnjeno ali pokvarjeno sporočilo in telefon, ki sporočil ne pozna,
// dirke ne pokvarijo; vrednosti iz sporočila so omejene; Simulacija po spletu ostane do zadnje števke enaka.
// Po pregledu c11 (PR #2167): en dotik da natanko en udarec prave velikosti tudi pri zakasnitvi 300 in 400 ms in izgubi 10 % (staro stanje
// prijateljevega avta, zapora do potrditve); ponarejena hitrost približevanja v sporočilu je omejena z znano hitrostjo med avtoma.
// Po ponovnem pregledu c11: več udarcev z različnimi številkami naenkrat da skupaj največ toliko kot en udarec (vsota sunkov para v oknu);
// lažna hitrost v stanju prijateljevega avta šteje največ do največje hitrosti njegovega avta.
// Po četrtem pregledu c11: hitrost prijateljevega avta za mejo šteje po spremembi njegove lege (ne po poslani hitrosti), nasprotni sunki
// drugih nasprotnikov meje ne dvigujejo, skupna sprememba hitrosti v oknu ima absolutno mejo iz poštenega čelnega trka pri 200 km/h.
// Postavitve starejših preverjanj zato pred udarcem peljejo dirko (vozi): kar je prej povedala poslana hitrost, zdaj pove lega.
// Po petem pregledu c11: počasne sličice (15 do 24/s in neenakomerne). Prijateljev avto se premakne enkrat na sličico, zato dovoljeni premik
// lege raste s časom od zadnje spremembe lege (največ SKOK_S); pošten hiter trk se ne izgubi več, absolutna meja okna ostane.
//   node tests/splet-sporocilo.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const { RAVNA, ravnina } = require('./lib/proga.js');   // the test circuit with a long straight, chosen in one place
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore(), TS = C.TRKI_SPLET;
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
Math.random = seeded(21);
const T = new C.Track(C.TRACKS.find(d => d.id === RAVNA));
const S0 = ravnina(T) + 10;   // (avta sta postavljena na njeno najdaljšo ravnino)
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
  const model = (id) => C.MODELS.find(m => m.id === id) || C.MODELS[0], mod = { 1: model(o.ma), 2: model(o.mb) };   // (o.ma, o.mb: model avta A in B; brez: prvi model)
  const telefon = (me, it) => { const race = new C.Race(T, { numAI: 0, playerGrid: me, laps: 1, phys: 'cs', playerModel: mod[me], seed: 3, remote: [{ id: 'p' + it, model: mod[it], num: it, name: 'X', grid: it }] });
    return { ime: 'p' + me, drugi: 'p' + it, race, P: race.player, F: race.remote, buf: [], zadnjiSt: -1e9, odlocil: 0, sprejel: 0, dvojnik: 0, zavrnil: 0, poslal: 0, potrdil: 0, cel: 1, sunek: 0, udarci: [], deli: [] }; };   // (cel: najmanjši delež sunka in hitrosti iz sporočila, ki je šel v vrsto; sunek: vsota vzetih, N s; udarci: [ms, N s])
  const A = telefon(1, 2), B = telefon(2, 1), oba = [A, B]; A.race.start(); B.race.start();
  for (let k = 0; k < 8 / DT && (A.P.locked || B.P.locked); k++) { A.race.step(DT); B.race.step(DT); }
  const i0 = T.idx(S0), put = (c, s, dir, sp) => { const i = T.idx(S0 + s), tx = T.tx[i] * dir, tz = T.tz[i] * dir; c.x = c.px = T.px[i]; c.z = c.pz = T.pz[i]; c.h = c.ph = Math.atan2(tz, tx); c.vx = tx * sp; c.vz = tz * sp; c.w = 0; c.vl = sp; T.query(c.x, c.z, -1, c.q); };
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
  // o.okvir: korakov dirke na sličico (število ali funkcija številke sličice; brez: OKVIR). Z njim netFrame teče z uro po korakih sličice, kot
  // v igri (dirka dohiti uro, potem netFrame z Net.now()); brez njega kot prej z uro pred koraki (stalen zamik ure, ki izida ne spremeni)
  const okv = typeof o.okvir === 'function' ? o.okvir : () => o.okvir || OKVIR, vsehKorakov = Math.round((o.trajanje || 2.5) / DT / OKVIR) * OKVIR; let prvi = null, tujeSporocilo = 0, koraki = 0;
  for (let f = 0; koraki < vsehKorakov; f++) {
    const N = okv(f), now = koraki * DT * 1000, nf = o.okvir && !o.uraPrej ? (koraki + N) * DT * 1000 : now;
    // onNet: kar je prišlo po žici
    for (let i = 0; i < zica.length;) { const w = zica[i]; if (w.at > now) { i++; continue; } zica.splice(i, 1); const X = w.za, m = w.m;
      if (m.t === 'st') { X.buf.push(m); X.buf.sort((p, q) => p.k - q.k); if (X.buf.length > 40) X.buf.shift(); }
      else if (X === B && o.star) tujeSporocilo++;   // (starejša različica igre: neznano sporočilo preskoči)
      else if (m.t === 'hit') { const r = TS.sprejmi(X.race, m, now, X.P, X.F); if (r === 1) { X.sprejel++; const Q = TS.korak(X.race, 0), u = Q[Q.length - 1], P = Math.hypot(u.Px, u.Pz); X.sunek += P; X.udarci.push([now, P]); const del = Math.min(P / Math.hypot(m.px, m.pz), u.vn / m.vn); X.cel = Math.min(X.cel, del); X.deli.push(del); } else if (r === 2) X.dvojnik++; else X.zavrnil++; if (r) poslji(X, { t: 'hok', k: m.k, od: m.od, za: m.za }, now); }
      else if (m.t === 'hok') { if (TS.potrjen(X.race, m, X.drugi)) X.potrdil++; } }
    const va = kmh(A.P), vb = kmh(B.P);
    for (const X of oba) for (const c of [X.P]) { c.inThr = 0; c.inBrk = 0; c.inSteer = 0; }
    for (let s = 0; s < N; s++) { A.race.step(DT); B.race.step(DT); }
    koraki += N;
    if (prvi == null && (Math.abs(kmh(A.P) - va) > 0.5 || Math.abs(kmh(B.P) - vb) > 0.5)) prvi = now;
    // netFrame: svoje stanje, udarci za drugi telefon (novi in nepotrjeni), prijateljev avto na svoje mesto
    for (const X of oba) {
      if (nf - X.zadnjiSt >= IV) { X.zadnjiSt = nf; poslji(X, stanjeOf(X.P, nf), nf); }
      if (o.cv === 6 && !o.brez && !(X === B && o.star)) for (const h of TS.poslji(X.race, nf)) { if (h.at === Math.round(nf)) X.odlocil++; X.poslal++; poslji(X, h, nf); }
      else if (o.brez) X.odlocil += TS.oddaj(X.race).length;
      if (X.buf.length) place(X.F, X.buf, nf, LAG);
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
  // (prijateljev avto 4,4 m za lastnim vozi 40 m/s, lastni 20 m/s: približujeta se z 20 m/s, sunek naprej v zadek je sunek takega trka)
  // (četrti pregled c11: hitrost prijateljevega avta za mejo šteje po spremembi lege. vozi: dirka teče s sekund, lastni avto vl m/s naravnost,
  // prijateljev je vsak korak postavljen raz(t) m za njim (t: sekund do konca); mk: zadnje pol sekunde se mu po legi približuje z 20 m/s)
  const mk0 = () => { const r = new C.Race(T, { numAI: 0, playerGrid: 2, laps: 1, phys: 'cs', playerModel: C.MODELS[0], seed: 3, remote: [{ id: 'p1', model: C.MODELS[0], num: 1, name: 'X', grid: 1 }] });
    r.start(); for (let k = 0; k < 8 / DT && r.player.locked; k++) r.step(DT); return r; };
  const vozi = (r, s, vl, raz) => { const P = r.player, F = r.remote;
    for (let i = Math.round(s / DT); i >= 0; i--) { const c = Math.cos(P.h), d = Math.sin(P.h), m = raz(i * DT); F.x = P.x - c * m; F.z = P.z - d * m; F.h = P.h; F.w = 0; P.vx = c * vl; P.vz = d * vl; P.w = 0; if (i) r.step(DT); }
    return r; };
  const mk = () => { const r = vozi(mk0(), 0.5, 20, t => 4.4 + 20 * t), P = r.player, F = r.remote; F.vx = Math.cos(P.h) * 40; F.vz = Math.sin(P.h) * 40; return r; };
  let r = mk(), P = r.player, F = r.remote; const masa = P.m.mass + (P.fuelKg || 0), ch = Math.cos(P.h), sh = Math.sin(P.h), del = (F.m.mass + (F.fuelKg || 0)) / (masa + F.m.mass + (F.fuelKg || 0));   // (del: mt / (ml + mt))
  const dober = (x) => Object.assign({ t: 'hit', k: 1, od: 1, za: 2, px: ch * 3000, pz: sh * 3000, rx: -ch * 2, rz: -sh * 2, vn: 5, km: 0, at: 1000 }, x);
  const slabi = [null, undefined, 7, 'hit', [], {}, { t: 'hit' }, dober({ k: 0 }), dober({ k: -1 }), dober({ k: 1.5 }), dober({ k: '1' }), dober({ k: 1e9 }), dober({ k: NaN }), dober({ od: 2, za: 1 }), dober({ od: 1, za: 1 }), dober({ od: 3 }), dober({ za: 5 }),
    dober({ od: null }), dober({ px: NaN }), dober({ pz: Infinity }), dober({ rx: '2' }), dober({ rz: null }), dober({ vn: 0 }), dober({ vn: -3 }), dober({ vn: NaN }), dober({ at: NaN }), dober({ at: 'zdaj' }), dober({ px: 1.7e308, pz: 1.7e308 }), dober({ rx: -1.7e308, rz: 1.7e308 }), dober({ t: 'st' })];
  const izidi = slabi.map(m => TS.sprejmi(r, m, 1000, P, F));
  check('pokvarjena sporočila (prazno, napačne vrste, NaN, neskončno, napačen par, k zunaj meja): zavrnjena brez potrditve, nič v vrsti', izidi.every(x => x === 0) && TS.korak(r, 0).length === 0, `${slabi.length} sporočil: ${izidi.join('')}`);
  const stari = [dober({ at: 1000 - TS.STAR_MS - 1 }), dober({ at: 1000 + TS.STAR_MS + 1 }), dober({ at: -1e15 })].map(m => TS.sprejmi(r, m, 1000, P, F));
  F.x += 500; const dalec = TS.sprejmi(r, dober({}), 1000, P, F); F.x -= 500;
  check('prestaro sporočilo, sporočilo iz prihodnosti in udarec avta, ki je daleč stran: potrjeno, ne vzeto', stari.every(x => x === 2) && dalec === 2 && TS.korak(r, 0).length === 0, `${stari.join('')}${dalec}`);
  // lega prijateljevega avta ni število (tretji pregled c11, točka 4): prej je šla mimo preverjanja dosega, udarec je bil vzet
  { const x0 = F.x, z0 = F.z, izidi = []; for (const [x, z] of [[NaN, z0], [x0, NaN], [NaN, NaN], [Infinity, z0]]) { F.x = x; F.z = z; izidi.push(TS.sprejmi(r, dober({}), 1000, P, F)); } F.x = x0; F.z = z0;
    const vVrsti = TS.korak(r, 0).length; TS.korak(r, 0).length = 0;
    check('lega prijateljevega avta ni število (x, z ali oba NaN, neskončno): udarec potrjen, ne vzet, nič v vrsti', izidi.every(x => x === 2) && vVrsti === 0 && cela(P), `izidi ${izidi.join('')}, v vrsti ${vVrsti}`); }
  // preveliki sunek, točka daleč zunaj avta, varovalo nad 1, hitrost nad mejo: omejeno
  const u = TS.beri(dober({ px: ch * 1e9, pz: sh * 1e9, rx: -ch * 500, rz: sh * 800, km: 40, vn: 10 }), 1000, P, F), u2 = TS.beri(dober({ vn: 1e6, km: -3 }), 1000, P, F);
  check('preveliki sunek, točka zunaj avta, varovalo nad 1, hitrost nad mejo: omejeno', u && Math.abs(Math.hypot(u.Px, u.Pz) - TS.P_NA_MV * masa * 10) < 1e-6 && Math.hypot(u.rx, u.rz) <= Math.hypot(P.m.len, P.m.wid) * 0.5 + TS.ROB_M + 1e-9 && u.kMin === 1 && u2 && Math.abs(u2.vn - (TS.VN_REZ_K * 20 + TS.VN_REZ)) < 0.5 && u2.kMin === 0 && Math.hypot(u2.Px, u2.Pz) === 3000,   // (hitrost nad mejo: do znane hitrosti med avtoma, 20 m/s, z rezervo)
    u ? `sunek ${Math.hypot(u.Px, u.Pz).toFixed(0)} N s (meja ${(TS.P_NA_MV * masa * 10).toFixed(0)}), točka ${Math.hypot(u.rx, u.rz).toFixed(2)} m od sredine` : 'ni prebrano');
  const v0 = Math.hypot(P.vx, P.vz), prvic = TS.sprejmi(r, dober({ px: ch * 1e9, pz: sh * 1e9, vn: 10 }), 1000, P, F), drugic = TS.sprejmi(r, dober({ px: ch * 1e9, pz: sh * 1e9, vn: 10 }), 1010, P, F), starejsi = TS.sprejmi(r, dober({ k: 1 }), 1020, P, F);
  r.step(DT); const dv = Math.hypot(P.vx, P.vz) - v0;
  const mejaV = Math.min(TS.P_NA_MV * 10, TS.P_VSOTA * del * (TS.VN_REZ_K * 20 + TS.VN_REZ));   // (en udarec: P_NA_MV krat vn; vsota para: P_VSOTA krat skupna masa krat dovoljena hitrost)
  check('preveliki sunek, vzet v dirki: hitrost avta se spremeni največ za mejo, enkrat (isti in starejši ključ zavrnjena)', prvic === 1 && drugic === 2 && starejsi === 2 && cela(P) && dv > 5 && dv <= mejaV + 0.5, `+${dv.toFixed(1)} m/s (meja ${mejaV.toFixed(1)} m/s pri 10 m/s iz sporočila in 20 m/s znanega približevanja)`);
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
  // 200 m/s in ogromnim sunkom: hitrost avta se spremeni največ za P_VSOTA krat delež mase krat rezervo (prej +54, +324, +2145 km/h)
  { const meja = TS.P_VSOTA * del * (TS.VN_REZ_K * 0.2 + TS.VN_REZ), izidi = [];
    for (const vn of [5, 30, 200]) {
      const q = vozi(mk0(), 0.5, 20, () => 14), A = q.player, G = q.remote, c = Math.cos(A.h), d = Math.sin(A.h);
      G.x = A.x - c * 14; G.z = A.z - d * 14; G.h = A.h; G.vx = A.vx = c * 20; G.vz = A.vz = d * 20; G.w = A.w = 0;
      const v0 = Math.hypot(A.vx, A.vz), ok = TS.sprejmi(q, dober({ px: c * 1e9, pz: d * 1e9, vn }), 1000, A, G); q.step(DT);
      izidi.push({ vn, ok, dv: Math.hypot(A.vx, A.vz) - v0, cela: cela(A) });
    }
    check('ponarejena hitrost približevanja (avta 14 m narazen, oba 72 km/h; vn 5, 30, 200 m/s): omejena z znano hitrostjo med avtoma', izidi.every(x => x.ok === 1 && x.cela && x.dv <= meja + 0.3),
      izidi.map(x => `vn ${x.vn}: +${(x.dv * 3.6).toFixed(1)} km/h`).join(', ') + ` (meja +${(meja * 3.6).toFixed(1)} km/h)`); }
  // več udarcev z različnimi številkami (ponovni pregled c11): ista avta, 5 in 100 sporočil naenkrat (k 1 do N, vn 200 m/s, ogromen sunek).
  // Vsota vseh je omejena kot en udarec (prej se je meja enega udarca seštela: +119 in +761 km/h). Enako, če pridejo po eno na korak
  // dirke (0,4 s, znotraj enega okna ZAPORA_S); v 1,4 s (tri okna) največ trikrat toliko. Meja okna: SKUPNO_K krat vsota para
  { const meja = TS.SKUPNO_K * TS.P_VSOTA * del * (TS.VN_REZ_K * 0.2 + TS.VN_REZ), izidi = [];
    const tekK = (N, naKorak, opis) => { const q = vozi(mk0(), 0.5, 20, () => 14), A = q.player, G = q.remote, c = Math.cos(A.h), d = Math.sin(A.h); let vzetih = 0, dv = 0, cel = true;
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
  // lažna hitrost v stanju prijateljevega avta (ponovni in tretji pregled c11, točka 2): avto 14 m spredaj, stanje pravi 80 in 300 m/s
  // (288 in 1080 km/h) nasproti in vrtenje 500 rad/s, nato en udarec z vn 200 m/s nazaj (kot pri čelnem trku). Njegova hitrost šteje največ
  // do največje hitrosti njegovega avta (vNaj), vrtenje do W_NAJ, vsota para P_VSOTA krat skupna masa (prej +686 in +745 km/h; pošten čelni
  // trk 250 proti 250 km/h da 228 km/h). Isti udarec naprej (avta bi se v smeri sunka oddaljevala): ni vzet
  { const izid = (hitrost, kako, smer) => { const q = vozi(mk0(), 0.5, 20, smer > 0 ? () => -14 : t => -14 - (hitrost + 20) * t), A = q.player,   // (sunek naprej: prijateljev avto se nasproti pelje tudi po legi)
      G = q.remote, c = Math.cos(A.h), d = Math.sin(A.h);
      G.x = A.x + c * 14; G.z = A.z + d * 14; G.h = A.h + Math.PI; A.vx = c * 20; A.vz = d * 20; A.w = 0;
      if (kako === 'st') { G.vx = G.vz = G.w = 0; TS.zamik(G, 0.1, { vx: -c * hitrost, vz: -d * hitrost, w: 500 }, 100); } else { G.vx = -c * hitrost; G.vz = -d * hitrost; G.w = 500; }
      const v0x = A.vx, v0z = A.vz, ok = TS.sprejmi(q, dober({ px: -smer * c * 1e9, pz: -smer * d * 1e9, rx: smer * c * 2, rz: smer * d * 2, vn: 200 }), 1000, A, G), vVrsti = TS.korak(q, 0).length; q.step(DT);
      return { hitrost, kako, ok, vVrsti, dv: Math.hypot(A.vx - v0x, A.vz - v0z), cel: cela(A), G }; };
    const izidi = [izid(80, 'avto', 1), izid(80, 'st', 1), izid(300, 'avto', 1), izid(300, 'st', 1)], proc = [izid(80, 'avto', -1), izid(300, 'st', -1)], G = izidi[0].G, rt = Math.hypot(G.m.len, G.m.wid) * 0.5;
    const vVrh = G.m.redline * Math.PI / 30 / (G.m.gears[G.m.gears.length - 1] * G.m.final) * G.m.rw, vN = TS.vNaj ? TS.vNaj(G) : vVrh * 1.15;   // (brez vNaj: stara koda, meja po isti formuli)
    const meja = (TS.P_VSOTA || NaN) * del * Math.min(TS.VN_MAX, TS.VN_REZ_K * (20 + vN + (TS.W_NAJ || 10) * rt) + TS.VN_REZ);
    const vsi = C.MODELS.map(m => TS.vNaj ? TS.vNaj({ m }) : NaN);
    check('lažna hitrost v stanju prijateljevega avta (288 in 1080 km/h nasproti, vrtenje 500 rad/s; en udarec z vn 200 m/s): šteje največ največja hitrost njegovega avta, vsota para P_VSOTA', izidi.every(x => x.ok === 1 && x.cel && x.dv <= meja + 0.3) && meja * 3.6 < 500 && vN >= vVrh && vN <= vVrh * 1.2 && vsi.every(v => v > 30 && v <= TS.VN_MAX / 2),
      izidi.map(x => `${(x.hitrost * 3.6).toFixed(0)} km/h ${x.kako === 'st' ? 'iz stanja' : 'na avtu'}: ${(x.dv * 3.6).toFixed(1)} km/h`).join(', ') + ` (meja ${(meja * 3.6).toFixed(1)} km/h; največja hitrost avta ${(vVrh * 3.6).toFixed(0)} km/h, šteje do ${(vN * 3.6).toFixed(0)} km/h)`);
    check('... udarec v smeri, v kateri se avta oddaljujeta (sunek naprej, prijateljev avto spredaj vozi nasproti): potrjen, ne vzet', proc.every(x => x.ok === 2 && x.vVrsti === 0 && x.cel && x.dv < 0.3),
      proc.map(x => `${(x.hitrost * 3.6).toFixed(0)} km/h: izid ${x.ok}, ${(x.dv * 3.6).toFixed(1)} km/h`).join(', ')); }
  // poplava udarcev (tretji pregled c11, točka 1): lastni avto 72 km/h, stanje prijateljevega avta (4,4 m zadaj) vsakih 8 ms pravi isto
  // hitrost, kot jo ima lastni avto (takoj, z zamikom 0,25 s, ali pa stalnih 72 km/h), 5 s prihajajo udarci z novo številko (vsak korak,
  // 10 in 2 na sekundo; vn 200 m/s, ogromen sunek naprej; tudi izmenično naprej in nazaj). Vsota sprememb hitrosti v katerem koli oknu
  // ZAPORA_S ostane pri meji rezerve (prej je vsak vzet udarec dvignil mejo naslednjih: do +140 km/h v oknu po 1,5 s in +1080 po 5 s)
  { const n05 = Math.round(TS.ZAPORA_S / DT), n25 = Math.round(0.25 / DT), izidi = [], mejaC = (cp) => (TS.SKUPNO_K || NaN) * (TS.P_VSOTA || NaN) * del * (TS.VN_REZ_K * cp + TS.VN_REZ);
    // (lastni avto med udarci sam izgublja hitrost: stanje, ki zamuja 0,25 s, je za izgubo v 0,25 s hitrejše, stanje, ki ne sledi, pa za izgubo
    // med dvema oknoma udarcev (ZAPORA_S); to je pravo približevanje od zadaj in šteje v mejo; izmerjeno v istem teku, brez deleža udarcev)
    const poplava = (sledi, vsak, izm) => { const q = vozi(mk0(), 0.5, 20, () => 4.4), A = q.player, G = q.remote, c = Math.cos(A.h), d = Math.sin(A.h), zg = [], dvs = [], sam = []; let k = 0, vzetih = 0, cel = true;
      A.vx = c * 20; A.vz = d * 20; A.w = 0;
      for (let i = 0; i < 5 / DT; i++) {
        zg.push([A.vx, A.vz]); const s = sledi === 'takoj' ? zg[i] : sledi === 'zamik' ? zg[Math.max(0, i - n25)] : zg[0];
        G.x = A.x - c * 4.4; G.z = A.z - d * 4.4; G.h = A.h; G.vx = s[0]; G.vz = s[1]; G.w = 0;
        if (i % vsak === 0) { k++; const sm = izm && k % 2 ? -1 : 1; if (TS.sprejmi(q, dober({ k, px: sm * c * 1e9, pz: sm * d * 1e9, rx: -sm * c * 2, rz: -sm * d * 2, vn: 200, at: 1000 + i }), 1000 + i, A, G) === 1) vzetih++; }
        let dv = 0, dvn = 0; for (const u of TS.korak(q, 0)) { dv += Math.hypot(u.Px, u.Pz) / masa; dvn += (u.Px * c + u.Pz * d) / masa; } dvs.push(dv);
        const v0 = A.vx * c + A.vz * d; q.step(DT); cel = cel && cela(A); sam.push(v0 + dvn - (A.vx * c + A.vz * d));
      }
      const nS = sledi === 'zamik' ? n25 : sledi === 'stalno' ? n05 : 1; let izg = 0, si = 0; for (let i = 0; i < sam.length; i++) { si += sam[i]; if (i >= nS) si -= sam[i - nS]; if (si > izg) izg = si; }
      let naj = 0, vs = 0; for (let i = 0; i < dvs.length; i++) { vs += dvs[i]; if (i >= n05) vs -= dvs[i - n05]; if (vs > naj) naj = vs; }   // (n05 zaporednih korakov: manj kot ZAPORA_S)
      izidi.push({ opis: `${sledi}${izm ? ' izmenično' : ''} ${vsak === 1 ? 'vsak korak' : Math.round(1 / (vsak * DT)) + '/s'}`, vzetih, naj, izg, meja: mejaC(0.2 + izg), vse: dvs.reduce((a, b) => a + b, 0), cel }); };
    for (const sledi of ['takoj', 'zamik', 'stalno']) for (const vsak of [1, Math.round(0.1 / DT), Math.round(0.5 / DT)]) poplava(sledi, vsak, false);
    poplava('takoj', 1, true); poplava('zamik', Math.round(0.1 / DT), true); poplava('stalno', 1, true); poplava('stalno', Math.round(0.1 / DT), true);
    check('poplava udarcev z novimi številkami 5 s (stanje sledi lastnemu avtu takoj, z zamikom 0,25 s ali ne sledi; vsak korak, 10/s, 2/s; tudi izmenično): v nobenem oknu ZAPORA_S več kot meja rezerve', izidi.every(x => x.cel && x.vzetih >= 1 && x.naj <= x.meja + 0.05 && x.meja * 3.6 < 15),
      izidi.map(x => `${x.opis}: vzetih ${x.vzetih}, okno ${(x.naj * 3.6).toFixed(1)} (meja ${(x.meja * 3.6).toFixed(1)}), vse ${(x.vse * 3.6).toFixed(0)} km/h`).join('; ') + ` (meja rezerve ${(mejaC(0.2) * 3.6).toFixed(1)} km/h; sam izgubi do ${(Math.max(...izidi.map(x => x.izg)) * 3.6).toFixed(1)} km/h)`); }
  // več nasprotnikov hkrati (tretji pregled c11, točka 3): 2, 5 in 11 prijateljevih avtov okrog lastnega (72 km/h), v istem koraku od vsakega
  // en udarec (vn 200 m/s, ogromen sunek proti lastnemu avtu). Pri enakih hitrostih in pri lažni hitrosti v stanju (1080 km/h proti lastnemu
  // avtu) je vsota vseh omejena kot SKUPNO_K udarcev enega (prej se je meja para seštela: +22, +54, +119 km/h in +1483, +3682, +7990 km/h)
  { const izidi = []; let rt = 0, vN = 0;
    const vec = (N, lazna) => { const rem = []; for (let g = 1; g <= N; g++) rem.push({ id: 'p' + g, model: C.MODELS[0], num: g, name: 'X' + g, grid: g });
      const q = new C.Race(T, { numAI: 0, playerGrid: N + 1, laps: 1, phys: 'cs', playerModel: C.MODELS[0], seed: 3, remote: rem });
      q.start(); for (let k = 0; k < 8 / DT && q.player.locked; k++) q.step(DT);
      const A = q.player, c = Math.cos(A.h), d = Math.sin(A.h); A.vx = c * 20; A.vz = d * 20; A.w = 0; let vzetih = 0, vsota = 0;
      q.remotes.forEach((G, i) => { const kot = A.h + 0.4 + 2 * Math.PI * i / N, px = Math.cos(kot), pz = Math.sin(kot);   // (px, pz: od prijateljevega avta proti lastnemu)
        G.x = A.x - px * 4.4; G.z = A.z - pz * 4.4; G.h = kot; G.vx = lazna ? px * 300 : A.vx; G.vz = lazna ? pz * 300 : A.vz; G.w = lazna ? 500 : 0; rt = Math.hypot(G.m.len, G.m.wid) * 0.5; vN = TS.vNaj ? TS.vNaj(G) : 100;
        if (TS.sprejmi(q, dober({ od: G.grid, za: A.grid, px: px * 1e9, pz: pz * 1e9, rx: -px * 2, rz: -pz * 2, vn: 200 }), 1000, A, G) === 1) vzetih++; });
      for (const u of TS.korak(q, 0)) vsota += Math.hypot(u.Px, u.Pz) / masa;
      q.step(DT); izidi.push({ N, lazna, vzetih, vsota, cel: cela(A), za: A.grid, n: q.remotes.length }); };
    for (const lazna of [false, true]) for (const N of [2, 5, 11]) vec(N, lazna);
    const k = (TS.SKUPNO_K || NaN) * (TS.P_VSOTA || NaN) * del, mejaE = k * (TS.VN_REZ_K * 0.2 + TS.VN_REZ), mejaL = k * Math.min(TS.VN_MAX, TS.VN_REZ_K * (20 + vN + (TS.W_NAJ || 10) * rt) + TS.VN_REZ);
    check('več nasprotnikov v istem koraku (2, 5, 11 avtov okrog lastnega; enake hitrosti in lažna hitrost v stanju): vsota vseh omejena kot SKUPNO_K udarcev enega', izidi.every(x => x.n === x.N && x.za === x.N + 1 && x.cel && x.vzetih >= 1 && x.vsota <= (x.lazna ? mejaL : mejaE) + 0.05),
      izidi.map(x => `${x.N}${x.lazna ? ' lažna' : ''}: vzetih ${x.vzetih}, ${(x.vsota * 3.6).toFixed(1)} km/h`).join('; ') + ` (meji ${(mejaE * 3.6).toFixed(1)} in ${(mejaL * 3.6).toFixed(1)} km/h)`); }
  // ... prava hitrost gre skozi neomejena, tudi ko ponovljena pošiljka pride po udarcu (znana hitrost med avtoma je medtem padla: okno)
  { const q = mk(), A = q.player, G = q.remote; q.step(DT);   // (pred: 20 m/s med avtoma zabeleženo)
    A.vx = G.vx; A.vz = G.vz; for (let k = 0; k < 0.6 / DT; k++) { G.x = A.x - Math.cos(A.h) * 4.4; G.z = A.z - Math.sin(A.h) * 4.4; q.step(DT); }
    const u = TS.beri(dober({ vn: 18 }), 1000, A, G); for (let k = 0; k < 2 / DT; k++) { G.x = A.x - Math.cos(A.h) * 34.4; G.z = A.z - Math.sin(A.h) * 34.4; q.step(DT); }   // (30 m dlje, po legi vozi z lastnim)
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
  // Četrti pregled c11. Napadalci: N prijateljevih avtov, ki jih test vsak korak postavi (lega(G, g, A, i, c, d)) in ki pošiljajo udarce z
  // novo številko, vn 200 m/s in ogromnim sunkom (udarec(g, i) -> smer sunka ali null). Meri spremembo hitrosti lastnega avta iz vzetih
  // udarcev: največ v enem koraku, v katerem koli oknu ZAPORA_S in v celem teku
  { const n05 = Math.round(TS.ZAPORA_S / DT), M = (id) => C.MODELS.find(m => m.id === id), kmh1 = (v) => (v * 3.6).toFixed(0);
    const napad = (o) => { const rem = []; for (let g = 1; g <= o.N; g++) rem.push({ id: 'p' + g, model: M(o.mt || 'kaze'), num: g, name: 'X' + g, grid: g });
      const q = new C.Race(T, { numAI: 0, playerGrid: o.N + 1, laps: 1, phys: 'cs', playerModel: M(o.ml || 'kaze'), seed: 3, remote: rem });
      q.start(); for (let k = 0; k < 8 / DT && q.player.locked; k++) q.step(DT);
      const A = q.player, c = Math.cos(A.h), d = Math.sin(A.h), m = A.m.mass + (A.fuelKg || 0), G0 = q.remotes[0], mt = G0.m.mass + (G0.fuelKg || 0), dvs = []; let k = 0, vzetih = 0, cel = true, vrh = 0;
      A.vx = c * 20; A.vz = d * 20; A.w = 0;
      for (let i = 0; i < o.s / DT; i++) {
        q.remotes.forEach((G, g) => { o.lega(G, g, A, i, c, d); const u = o.udarec(g, i, c, d);
          if (u) { k++; if (TS.sprejmi(q, dober({ k, od: G.grid, za: A.grid, px: u[0] * 1e9, pz: u[1] * 1e9, rx: -u[0] * 2, rz: -u[1] * 2, vn: 200, at: 1000 + i }), 1000 + i, A, G) === 1) vzetih++; } });
        let dv = 0; for (const u of TS.korak(q, 0)) dv += Math.hypot(u.Px, u.Pz) / m; dvs.push(dv);
        q.step(DT); cel = cel && cela(A); vrh = Math.max(vrh, Math.hypot(A.vx, A.vz));
      }
      let okno = 0, vs = 0, en = 0; for (let i = 0; i < dvs.length; i++) { vs += dvs[i]; if (i >= n05) vs -= dvs[i - n05]; if (vs > okno) okno = vs; if (dvs[i] > en) en = dvs[i]; }
      const del = mt / (m + mt), dvAbs = (TS.DV_K || NaN) * del * Math.min(TS.V_CELNI || NaN, TS.vNaj(A) + TS.vNaj(G0));
      return { opis: o.opis, vzetih, okno, en, vse: dvs.reduce((a, b) => a + b, 0), cel, vrh, del, dvAbs, rez: TS.SKUPNO_K * TS.P_VSOTA * del * (TS.VN_REZ_K * 1 + TS.VN_REZ) }; };   // (rez: meja okna iz rezerve, z 1 m/s za to, kar avto med udarci izgubi sam)
    const izpis = (x) => `${x.opis}: vzetih ${x.vzetih}, korak ${kmh1(x.en)}, okno ${kmh1(x.okno)}, vse ${kmh1(x.vse)}, vrh ${kmh1(x.vrh)} km/h`;
    // v krogu okrog lastnega avta (en sam: 14 m spredaj), z nosom proti njemu, brez dotika (razmik pol metra, tudi med sosedi v krogu: dotik bi
    // lastni avto premikal in lega, ki mu sledi, bi po legi vozila); lega sledi lastnemu avtu; stanje trdi 300 m/s proti lastnemu avtu in vrtenje 500 rad/s
    const krog = (N, kako, R) => (G, g, A, i, c, d) => { const kot = N === 1 ? Math.PI : 0.4 + 2 * Math.PI * g / N, px = -(c * Math.cos(kot) - d * Math.sin(kot)), pz = -(d * Math.cos(kot) + c * Math.sin(kot)), r = R || (N === 1 ? 14 : Math.max(Math.hypot(A.m.len, A.m.wid) * 0.5 + 0.5, (G.m.wid + 1) * N / (2 * Math.PI)) + G.m.len * 0.5);
      G.x = A.x - px * r; G.z = A.z - pz * r; G.h = Math.atan2(pz, px); G.p = [px, pz];
      if (kako === 'st') { G.vx = G.vz = G.w = 0; TS.zamik(G, 0.1, { vx: px * 300, vz: pz * 300, w: 500 }, 100); } else if (kako === 'avto') { G.vx = px * 300; G.vz = pz * 300; G.w = 500; } else { G.vx = c * 20; G.vz = d * 20; G.w = 0; } };
    const smerOd = (N) => (g, i, c, d) => { const kot = N === 1 ? Math.PI : 0.4 + 2 * Math.PI * g / N; return [-(c * Math.cos(kot) - d * Math.sin(kot)), -(d * Math.cos(kot) + c * Math.sin(kot))]; };
    // najdba 1: lažna hitrost v stanju, udarec vsakih 20 korakov, 6 s (prej: korak do 583, okno do 691 in z 2 do 11 nasprotniki do 810 km/h)
    { const izidi = [];
      for (const kako of ['avto', 'st']) for (const N of [1, 2, 11]) { const sm = smerOd(N); izidi.push(napad({ opis: `${N} ${kako === 'st' ? 'iz stanja' : 'na avtu'}`, N, s: 6, lega: krog(N, kako), udarec: (g, i, c, d) => i % 20 === 0 ? sm(g, i, c, d) : null })); }
      check('ponavljajoča se lažna hitrost v stanju (1080 km/h proti lastnemu avtu, lega se ne približuje; udarec vsakih 20 korakov 6 s; 1, 2 in 11 nasprotnikov): šteje hitrost iz spremembe lege, okno pri meji rezerve', izidi.every(x => x.cel && x.vzetih >= 1 && x.okno <= x.rez + 0.05 && x.rez * 3.6 < 20 && x.vse <= 12 * x.rez),
        izidi.map(izpis).join('; ') + ` (meja okna ${(izidi[0].rez * 3.6).toFixed(1)} km/h)`); }
    // najdba 2: dva nasprotnika v zmenku, stalnih 72 km/h, eden potiska naprej, drugi nazaj, izmenično vsakih 0,25 s, 8 s (prej 41 do 115 km/h
    // na okno, 165 kg proti 7000 kg 269 km/h); z dvema izmenjujočima se napadalcema z lažno hitrostjo v stanju in z 11 nasprotniki, ki se vrstijo
    { const izidi = [], par2 = (kako) => (G, g, A, i, c, d) => { const s = g ? 1 : -1, r = (A.m.len + G.m.len) * 0.5 + 0.6; G.x = A.x + s * c * r; G.z = A.z + s * d * r;   // (tik spredaj in zadaj, brez dotika)
          G.h = Math.atan2(d, c);
          if (kako === 'st') { G.vx = G.vz = G.w = 0; TS.zamik(G, 0.1, { vx: -s * c * 300, vz: -s * d * 300, w: 500 }, 100); } else { G.vx = c * 20; G.vz = d * 20; G.w = 0; } };
      const izm2 = (vsak) => (g, i, c, d) => i % vsak === 0 && (i / vsak) % 2 === g ? [g ? -c : c, g ? -d : d] : null;
      for (const [ml, mt] of [['kaze', 'kaze'], ['kaze', 'ev'], ['kaze', 'predsednik'], ['kaze', 'titan'], ['kaze', 'kamen'], ['mravlja', 'kamen']]) izidi.push(napad({ opis: `${M(ml).mass} proti ${M(mt).mass} kg`, N: 2, ml, mt, s: 8, lega: par2('stalno'), udarec: izm2(30) }));
      izidi.push(napad({ opis: 'kaze proti kamen, vsak korak', N: 2, mt: 'kamen', s: 8, lega: par2('stalno'), udarec: izm2(1) }));
      izidi.push(napad({ opis: 'mravlja proti kamen, lažna hitrost v stanju', N: 2, ml: 'mravlja', mt: 'kamen', s: 8, lega: par2('st'), udarec: izm2(30) }));
      { const sm = smerOd(11); for (const kako of ['stalno', 'st']) izidi.push(napad({ opis: `11 nasprotnikov po vrsti${kako === 'st' ? ', lažna hitrost' : ''}`, N: 11, mt: 'kamen', s: 8, lega: krog(11, kako), udarec: (g, i, c, d) => i % 10 === 0 && (i / 10) % 11 === g ? sm(g, i, c, d) : null })); }
      check('dva nasprotnika z nasprotnima sunkoma (stalnih 72 km/h, izmenično naprej in nazaj 8 s; 1240 kg proti 1240 do 7000 kg, 165 proti 7000 kg; tudi vsak korak, z lažno hitrostjo in 11 nasprotnikov po vrsti): meja ne raste iz sunkov drugega nasprotnika', izidi.every(x => x.cel && x.vzetih >= 1 && x.okno <= x.rez + 0.05 && x.rez * 3.6 < 30),   // (meja rezerve raste z deležem mase: do 26 km/h pri 165 proti 7000 kg)
        izidi.map(izpis).join('; ') + ` (meje okna ${izidi.map(x => (x.rez * 3.6).toFixed(1)).join(' ')} km/h)`); }
    // napad z lego: nasprotnik svojo lego res pelje proti lastnemu avtu (30 m v 0,3 s, 360 km/h), udari, skoči nazaj in ponovi; in žaga
    // (počasi nazaj, v enem koraku 6 m naprej). Prvo je po legi pravo približevanje: velja absolutna meja okna (DV_K krat delež mase krat
    // največ 400 km/h približevanja) in KNJIGA_K takih v KNJIGA_S; žaga ne da nič (šteje najmanjša hitrost čez osnove 0,1, 0,2 in 0,4 s)
    { const nalet = (G, g, A, i, c, d) => { const f = (i % 60) / 36, r = f < 1 ? 34 - 30 * f : 4; G.x = A.x + c * r; G.z = A.z + d * r; G.h = Math.atan2(-d, -c); G.vx = -c * 100; G.vz = -d * 100; G.w = 0; };
      const zaga = (G, g, A, i, c, d) => { const r = 5 + 6 * (i % 12) / 12; G.x = A.x + c * r; G.z = A.z + d * r; G.h = Math.atan2(-d, -c); G.vx = -c * 300; G.vz = -d * 300; G.w = 0; };
      const a = napad({ opis: 'nalet po legi 360 km/h, dvakrat na sekundo', N: 1, s: 6, lega: nalet, udarec: (g, i, c, d) => i % 60 === 40 ? [-c, -d] : null }), a2 = napad({ opis: 'isto, 165 proti 7000 kg', N: 1, ml: 'mravlja', mt: 'kamen', s: 6, lega: nalet, udarec: (g, i, c, d) => i % 60 === 40 ? [-c, -d] : null });
      const b = napad({ opis: 'žaga', N: 1, s: 6, lega: zaga, udarec: (g, i, c, d) => i % 12 === 0 ? [-c, -d] : null });
      check('napad z lego (nalet 360 km/h po legi in skok nazaj, 6 s; žaga): okno pod absolutno mejo, v 6 s največ KNJIGA_K takih; žaga pri meji rezerve', [a, a2].every(x => x.cel && x.vzetih >= 1 && x.okno <= x.dvAbs + 0.05 && x.vse <= TS.KNJIGA_K * x.dvAbs + 0.05) && b.cel && b.okno <= b.rez + 0.05,
        [a, a2, b].map(izpis).join('; ') + ` (absolutna meja okna ${kmh1(a.dvAbs)} in ${kmh1(a2.dvAbs)} km/h)`); }
    // peti pregled c11: lega napadalca se spremeni samo enkrat na sličico (vsakih 8 ali 12 korakov, vmes stoji; po popravku počasnih sličic
    // to ni več skok lege). Nalet po legi, tudi trije nasprotniki hkrati, ostane pod absolutno mejo okna in KNJIGA_K takih v KNJIGA_S;
    // dolga tišina ne odpre skoka: 1 s mirovanja in skok 17 m tik pred udarcem je skok lege (zgodovina znova; vzame se toliko kot brez skoka,
    // ko se lastni avto s 72 km/h sam približuje stoječemu); skok 10 m (do vNaj · SKOK_S + SKOK_M) šteje kot vožnja in ostane pod absolutno mejo
    { const stop = (lega, K) => { const z = []; return (G, g, A, i, c, d) => { if (i % K === 0 || !z[g]) { lega(G, g, A, i, c, d); z[g] = [G.x, G.z]; } else { G.x = z[g][0]; G.z = z[g][1]; } }; };
      const nalet = (kot) => (G, g, A, i, c, d) => { const k = (g - 1) * kot, px = c * Math.cos(k) - d * Math.sin(k), pz = d * Math.cos(k) + c * Math.sin(k), f = (i % 60) / 36, r = f < 1 ? 36 - 30 * f : 6; G.x = A.x + px * r; G.z = A.z + pz * r; G.h = Math.atan2(-pz, -px); G.vx = -px * 100; G.vz = -pz * 100; G.w = 0; };
      const sunek = (kot) => (g, i, c, d) => { const k = (g - 1) * kot; return i % 60 === 40 ? [-(c * Math.cos(k) - d * Math.sin(k)), -(d * Math.cos(k) + c * Math.sin(k))] : null; };
      const izidi = [];
      for (const K of [8, 12]) for (const [ml, mt] of [['kaze', 'kaze'], ['kaze', 'kamen'], ['mravlja', 'kamen']]) for (const N of [1, 3]) izidi.push(napad({ opis: `${N} × ${ml}-${mt} vsakih ${K}`, N, ml, mt, s: 6, lega: stop(nalet(N === 1 ? 0 : 0.7), K), udarec: N === 1 ? (g, i, c, d) => sunek(0)(1, i, c, d) : sunek(0.7) }));
      const tisina = (skok) => { let z = null; return (G, g, A, i, c, d) => { const f = i % 144; if (f === 0 || !z) z = [A.x + c * (30 + skok), A.z + d * (30 + skok)]; if (f === 120) { z[0] -= c * skok; z[1] -= d * skok; } G.x = z[0]; G.z = z[1]; G.h = Math.atan2(-d, -c); G.vx = -c * 300; G.vz = -d * 300; G.w = 0; }; };
      const [t0, t, t10] = [0, 17, 10].map(skok => napad({ opis: skok ? `tišina 1 s in skok ${skok} m` : 'tišina brez skoka', N: 1, s: 6, lega: tisina(skok), udarec: (g, i, c, d) => i % 144 === 122 ? [-c, -d] : null }));
      check('napad z lego enkrat na sličico (nalet po legi vsakih 8 in 12 korakov, 1 in 3 nasprotniki; tišina 1 s in skok 17 m): okno pod absolutno mejo, v 6 s največ KNJIGA_K takih; skok 17 m po tišini ne doda nič',
        izidi.every(x => x.cel && x.vzetih >= 1 && x.okno <= x.dvAbs + 0.05 && x.vse <= TS.KNJIGA_K * x.dvAbs + 0.05) && t.cel && t.vzetih >= 1 && t.okno <= t0.okno + 0.05 && t10.okno <= t10.dvAbs + 0.05,
        [...izidi, t0, t, t10].map(izpis).join('; ') + ` (absolutne meje okna ${[...new Set(izidi.map(x => kmh1(x.dvAbs)))].join(', ')} km/h)`); }
  }
  // pošten trk pri 200 km/h (čelni 200 proti 200 km/h, nalet 200 km/h v stoječega; enaka avta, 7000 proti 165 kg in obratno, 5300 proti
  // 798 kg; zakasnitev 0, 50 in 150 ms): sporočilo gre v vrsto neokrnjeno (delež 1), nobeno ni zavrnjeno
  { const izidi = [];
    for (const [ma, mb] of [['kaze', 'kaze'], ['kamen', 'mravlja'], ['mravlja', 'kamen'], ['titan', 'formula']]) for (const [ime, sc] of [['čelno', { a: [0, 1, 200], b: [30, -1, 200] }], ['nalet', { a: [0, 1, 200], b: [14, 1, 0] }]]) for (const lat of [0, 50, 150]) {
      const x = tek({ cv: 6, sc, lat, ma, mb, trajanje: 3 }); izidi.push({ opis: `${ma}-${mb} ${ime} ${lat}`, n: x.B.sprejel, zavr: x.B.zavrnil, cel: x.B.cel, cela: x.cela, dv: Math.max(0, ...x.B.udarci.map(u => u[1])) / x.B.P.m.mass }); }
    C.setTest({ cv: 6 });
    const slabi = izidi.filter(x => !(x.n >= 1 && x.zavr === 0 && x.cel > 0.999 && x.cela)), naj = izidi.reduce((a, b) => b.dv > a.dv ? b : a);
    check('pošten trk pri 200 km/h (čelni in nalet; enaka avta, težek proti lahkemu in obratno; zakasnitev do 150 ms): neokrnjen', slabi.length === 0, `${izidi.length} tekov, okrnjenih ${slabi.length}${slabi.length ? ' (' + slabi.map(x => `${x.opis}: delež ${x.cel.toFixed(2)}`).join(', ') + ')' : ''}; največji udarec ${naj.opis}: ${(naj.dv * 3.6).toFixed(0)} km/h`); }
  // peti pregled c11, počasne sličice: prijateljev avto se premakne enkrat na sličico (netFrame po korakih sličice), dirka pa naredi 5 do 8
  // korakov. Prej je bil premik ene sličice (300 km/h pri 20/s: 4,2 m) nad dovoljenim za en korak, zgodovina lege se je vsako sličico začela
  // znova in pošten hiter trk je bil potrjen, a ne vzet. 15, 20 in 24 sličic/s in neenakomerne 15 do 30/s; nalet 250 v 120 in 300 v 150 km/h;
  // zakasnitev 0, 50 in 150 ms; brez izgube in z izgubo 10 %: odločevalec odloči, prejemnik prvi udarec vzame neokrnjen
  { const izidi = [];
    for (const [ime, sc] of [['250 v 120', { a: [0, 1, 250], b: [30, 1, 120] }], ['300 v 150', { a: [0, 1, 300], b: [30, 1, 150] }]]) for (const [sl, K] of [['15/s', 8], ['20/s', 6], ['24/s', 5], ['15–30/s', 0]]) for (const lat of [0, 50, 150]) for (const izguba of [0, 0.1]) for (const seme of [3, 11, 29, 47]) {
      const r = seeded(seme * 13 + 5), kor = [], okvir = K || ((f) => { while (kor.length <= f) kor.push(4 + Math.floor(r() * 5)); return kor[f]; });
      const x = tek({ cv: 6, sc, lat, izguba, seme, okvir, trajanje: 3 });
      izidi.push({ opis: `${ime} ${sl} ${lat} ms${izguba ? ' z izgubo' : ''} seme ${seme}`, sl, odl: x.A.odlocil, n: x.B.sprejel, del: x.B.deli.length ? x.B.deli[0] : 0, cela: x.cela }); }
    C.setTest({ cv: 6 });
    const brez = izidi.filter(x => !x.odl), izg = izidi.filter(x => x.odl && !x.n), okr = izidi.filter(x => x.n && !(x.del > 0.999)), necele = izidi.filter(x => !x.cela);
    const po = (sez) => ['15/s', '20/s', '24/s', '15–30/s'].map(sl => `${sl} ${sez.filter(x => x.sl === sl).length}`).join(', ');
    check('počasne sličice (15, 20, 24/s in neenakomerne 15–30/s; nalet 250 v 120 in 300 v 150 km/h; zakasnitev 0, 50, 150 ms; z izgubo 10 % in brez): noben pošten trk izgubljen ali okrnjen', brez.length + izg.length + okr.length + necele.length === 0,
      `${izidi.length} tekov; brez odločitve ${brez.length}, izgubljenih ${izg.length} (${po(izg)}), prvi udarec okrnjen ${okr.length} (${po(okr)})${okr.length ? ', najmanjši delež ' + Math.min(...okr.map(x => x.del)).toFixed(2) : ''}`); }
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
