// Reševanje na prosto mesto pri trkih Realistična (Trki M5; js/core.js KR_PR, Race._prPlace in _prFree). Prej je reševanje (gumb,
// samodejno, iz zastoja, nova kolesa ob cesti) avto postavilo na običajno mesto, tudi če je tam kdo stal ali ravno pripeljal: v 90
// vožnjah je 30 od 87 rešenih avtov pristalo v drugem. Zdaj: običajno mesto, če je prosto in avta tam še sekundo nihče ne zadene,
// sicer najbližje prosto ob njem na asfaltu, sicer do 30 m nazaj. Nikoli naprej, nikoli čez črto, prevožena pot ne zraste. V Klasični
// se mesto zamenja samo, če je ta hip res zasedeno. »Prej« je tu isto reševanje brez iskanja (race._prPlace vrne null).
//   node tests/resevanje-prosto.test.js
// @run 10 s
// @run with ^js/core\.js$
'use strict';
const { loadCore } = require('./lib/core.js');
const SIM = require('./lib/sim.js');
const { boxOv } = require('../tools/trki/posnetek.js');
const C = loadCore(), checks = [];
function check(name, cond, detail) { checks.push(!!cond); console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${detail ? '  ' + detail : ''}`); }
const M = (id) => C.MODELS.find(m => m.id === id), f2 = (x) => x.toFixed(2);

// ---- prizor: dirka na progi, vsi daleč stran, potem »postavi« koga na mesto s (m), lat (m od sredine), v (m/s), kot (rad)
const PROGE = {}, proga = (id) => PROGE[id] || (PROGE[id] = new C.Track(C.TRACKS.find(d => d.id === id)));
function dirka(tid, phys, o = {}) {
  C.setTest('cv' in o ? (o.cv === null ? {} : { cv: o.cv }) : { cv: 6 });
  Math.random = SIM.seeded(77);
  const T = proga(tid), race = new C.Race(T, Object.assign({ numAI: 5, playerGrid: 3, laps: 5, playerModel: M('sovadirka') || C.MODELS[4], assist: 2, seed: 9, difficulty: 1, damage: 2, phys }, o.opts)); race.start();
  race.cars.forEach((c, k) => { if (c !== race.player) postavi(race, c, T.len * 0.6 + k * 25, 0); });
  return race;
}
function postavi(race, c, s, lat, v = 0, kot = 0, krog = 1) {
  const T = race.track, i = T.idx(s), h = T.hd[i] + kot;
  c.place(T.px[i] + T.nx[i] * lat, T.pz[i] + T.nz[i] * lat, h); if (T.hasElev) c.y = c.py = T.hy[i];
  c.q = T.query(c.x, c.z, i, c.q); c.sPrev = c.q.s; c.dist = (T.open ? 0 : krog * T.len) + c.q.s; c.vx = Math.cos(h) * v; c.vz = Math.sin(h) * v;
  return c;
}
const mesto = (T, s) => T.rl[T.idx(s)] * 0.5;   // običajno mesto: pol poti od sredine do idealne črte
function ravnina(T) {   // sredina najdaljšega ravnega dela (m): tam se dve ravni poti res srečata
  let naj = 0, s = 0, a = 5; for (let i = 6; i < T.N - 5; i++) { if (Math.abs(Math.atan2(Math.sin(T.hd[i] - T.hd[a]), Math.cos(T.hd[i] - T.hd[a]))) > 0.03) a = i; else if (i - a > naj) { naj = i - a; s = (i + a) / 2 * T.ds; } }
  return s;
}

// ---- kaj stoji na cesti in kako globoko je rešeni avto (s prikolico) v tem, tudi čez `t` sekund, če gre vsak naprej kot zdaj
const lik = (o) => ({ x: o.x, z: o.z, h: o.h, vx: o.vx || 0, vz: o.vz || 0, m: { len: o.m ? o.m.len : o.len, wid: o.m ? o.m.wid : o.wid } });
const spriklopom = (o) => { const L = [lik(o)]; for (let b = o.tl; b; b = b.next) if (!b.fall) L.push(lik(b)); return L; };
function drugi(race, c) {
  let L = []; for (const o of race.cars) if (o !== c) L = L.concat(spriklopom(o));
  if (race.tf) for (const v of race.tf.veh) if (!v.off && !v.hid) L.push(lik(v));
  if (race.fl && race.fl.sc && race.fl.sc.car) L.push(lik(race.fl.sc.car));
  return L;
}
function globoko(race, c, t = 0) {
  let g = 0; const D = drugi(race, c), A = spriklopom(c), gre = (o, w, k) => Object.assign({}, o, { x: o.x + w.vx * k, z: o.z + w.vz * k });
  for (let k = 0; k <= t + 1e-9; k += 0.02) for (const a of A) for (const b of D) { if (Math.hypot(a.x - b.x, a.z - b.z) > 140) continue; const o = boxOv(gre(a, A[0], k), gre(b, b, k)); if (o && o.pen > g) g = o.pen; }
  return g;
}

// ---- isti prizor dvakrat: reševanje prej (običajno mesto) in zdaj; kaj se je spremenilo
function resi(sestavi, jam, prej) {
  const { race, c } = sestavi(), T = race.track, d0 = c.dist, s0 = c.q.s, kljuci = Object.keys(c).sort().join(); let napaka = null;
  if (prej) race._prPlace = () => null;
  try { race.rescue(c, jam); } catch (e) { napaka = e; }
  if (prej) delete race._prPlace;
  let nazaj = s0 - c.q.s; if (!T.open) { if (nazaj > T.len / 2) nazaj -= T.len; if (nazaj < -T.len / 2) nazaj += T.len; }
  const kot = Math.atan2(Math.sin(c.h - T.hd[c.q.i]), Math.cos(c.h - T.hd[c.q.i])), pol = c.m.wid / 2, rob = Math.min(T.wAt(c.q.i), c.q.d > 0 ? T.br[c.q.i] : T.bl[c.q.i]);
  return { race, c, napaka, pen: globoko(race, c), pen1: globoko(race, c, 1), nazaj, dd: c.dist - d0, krog: Math.floor(c.dist / T.len) - Math.floor(d0 / T.len), lat: c.q.d, rob: rob - Math.abs(c.q.d) - pol, kot: Math.abs(kot),
    nan: ![c.x, c.z, c.h, c.vx, c.vz, c.dist, c.q.s].every(Number.isFinite), stanje: SIM.raceState(race) + spriklopom(c).map(SIM.stateLine).join('|'), polja: Object.keys(c).sort().join() === kljuci };
}
const par = (sestavi, jam) => ({ prej: resi(sestavi, jam, true), zdaj: resi(sestavi, jam, false) });
const opis = (p) => `prej ${f2(p.prej.pen)} m v drugem, zdaj ${f2(p.zdaj.pen)} m; ${f2(p.zdaj.nazaj)} m nazaj, ${f2(p.zdaj.lat)} m od sredine`;
const dobro = (z) => !z.napaka && !z.nan && z.pen === 0 && z.nazaj > -0.3 && z.nazaj < 33 && z.dd <= 0 && z.krog === 0 && z.rob > 0.2 && z.kot < 0.03;
const enako = (p) => !p.zdaj.napaka && p.zdaj.stanje === p.prej.stanje;

const IME = { nova: 'Nova', cs: 'Klasična' }, TRAM = !!(C.TRACKS.find(d => d.id === 'zurich') || {}).ringTf;   // (Zürich s prometom in tramvaji; dokler ga ni, ni vrstic 2b)
for (const phys of ['nova', 'cs']) {
  const N = phys === 'nova', ime = IME[phys], S0 = Math.round(ravnina(proga('jezero')));
  const prizor = (tid, o, f) => () => { const race = dirka(tid, phys, o), P = race.player; race.state = 'racing'; postavi(race, P, S0, 0); const c = f(race, P); return { race, c: c && c.place ? c : P }; };
  const ai = (race) => race.cars.filter(c => c !== race.player);

  // 1. prosto mesto: vse do zadnjega bita kot prej
  check(`${ime}: nikogar blizu, isto mesto in isto stanje kot prej`, enako(par(prizor('jezero', {}, () => null))));
  check(`${ime}: vlačilec s prikolico, nikogar blizu, isto kot prej`, enako(par(prizor('jezero', { opts: { playerModel: M('cisterna') } }, () => null))));

  // 2. na mestu nekdo stoji: avto, prikolica, vozilo iz prometa, varnostni avto; rešeni s svojo prikolico; ozka cesta
  const na = (r) => mesto(r.track, S0), zaseden = (kaj, tid, o, f, meja = 0.5) => { const p = par(prizor(tid, o, f)); check(`${ime}: ${kaj}`, p.prej.pen > meja && dobro(p.zdaj), opis(p)); return p; };
  const p = zaseden('na mestu stoji avto', 'jezero', {}, (r) => { postavi(r, ai(r)[0], S0 - 1, na(r)); });
  check(`${ime}: rešeni avto nima nobenega novega polja (zgledi, posnetki, splet)`, p.zdaj.polja);
  zaseden('na mestu stoji prikolica vlačilca', 'jezero', { opts: { fieldModel: M('cisterna') } }, (r) => { postavi(r, ai(r)[0], S0 + 9, na(r)); });
  zaseden('vlačilec: na mestu njegove prikolice stoji avto', 'jezero', { opts: { playerModel: M('cisterna') } }, (r) => { postavi(r, ai(r)[0], S0 - 9, na(r)); });
  zaseden('ozka cesta (9 m), na njej vštric dva avta: prostor je samo nazaj', 'kudowa', {}, (r) => { postavi(r, ai(r)[0], S0, -1.7); postavi(r, ai(r)[1], S0, 1.7); });
  zaseden('na mestu stoji vozilo iz prometa', 'trebevic', { opts: { numAI: 1, playerGrid: 2, traffic: true } }, (r) => { const v = r.tf.veh.find(v => v.len > 3.5 && v.wid > 1.5), T = r.track, i = T.idx(S0);
    Object.assign(v, { x: T.px[i] + T.nx[i] * na(r), z: T.pz[i] + T.nz[i] * na(r), y: T.hy[i], h: T.hd[i], vx: 0, vz: 0, off: false, hid: false }); });
  zaseden('na mestu stoji varnostni avto', 'jezero', {}, (r) => { const T = r.track, i = T.idx(S0); r.fl = { sc: { car: { x: T.px[i] + T.nx[i] * na(r), z: T.pz[i] + T.nz[i] * na(r), y: 0, h: T.hd[i], vx: 0, vz: 0, m: M('vortex') } } }; });
  // nova kolesa: rešeni avto stoji ob cesti; ko tam že kdo stoji, dobi svoje mesto za njim
  const kolesa = (r, P) => { P.wreck = { wl: 1, nL: 1, fix: 0, seq: null, st: 0, at: null, hold: 0, lt: 0, dnf: false, dnfT: null }; };
  { const q = par(prizor('jezero', {}, (r, P) => { kolesa(r, P); const X = ai(r)[0]; postavi(r, X, S0, r.track.w + 2); })), z = q.zdaj;
    check(`${ime}: nova kolesa ob cesti, tam že stoji drug avto`, q.prej.pen > 0.5 && !z.napaka && !z.nan && z.pen === 0 && z.dd <= 0 && z.krog === 0 && z.nazaj < 33 && Math.abs(z.lat - q.prej.lat) < 0.3 && z.c.wreck.fix === 1 && z.c.wreck.hold === 6 && z.c.speed < 0.1, opis(q));
    check(`${ime}: nova kolesa ob cesti, mesto prosto: isto kot prej`, enako(par(prizor('jezero', {}, kolesa)))); }

  // 2b. tramvaj (Zürich, js/tramvaj.js): deli tramvaja na cesti so v race.tf.veh, zato šteje kot vsako vozilo. Svoje pravilo (aside) ima
  // za avto pred njim ali za njim; tu je izklopljeno. Tik pred tramvajem, ki vozi, pa ostane vklopljeno
  if (TRAM) {
    const o = { opts: { numAI: 1, playerGrid: 2, traffic: true } };
    const tram = (r, ok) => { const N = r.tf.trams; for (const v of r.tf.veh) if (!v.tram) v.off = true;   // (tu vozijo samo tramvaji: promet, ki med iskanjem stoji, bi jih ustavil)
      for (let k = 0; k < 120 * 240; k++) { N.step(1 / 120); for (const t of N.trams) if (t.on && t.v > 6) for (const v of t.B) if (!v.off && ok(v, t, mesto(r.track, v.s))) return v; } throw new Error('v 240 s ni tramvaja na cesti'); };
    zaseden('na mestu je tramvaj', 'zurich', o, (r, P) => { const v = tram(r, (v, t, m) => v === t.B[v.dir > 0 ? 6 : 0] && Math.abs(v.d - m) < 0.8); r.tf.trams.aside = () => null; postavi(r, P, v.s, 0); });
    const p = par(prizor('zurich', o, (r, P) => {   // (čelo tramvaja, ki pelje naravnost proti običajnemu mestu 4 m pred njim)
      const T = r.track, s = (v) => v.s + v.dir * (v.len / 2 + P.m.len / 2 + 4), v = tram(r, (v, t) => { const i = T.idx(s(v)), m = T.rl[i] * 0.5, x = T.px[i] + T.nx[i] * m - v.x, z = T.pz[i] + T.nz[i] * m - v.z; return v === t.B[0] && !r.tf.trams.px.some(p => !p.tf) && Math.abs(x * Math.sin(v.h) - z * Math.cos(v.h)) < 1.2; });
      postavi(r, P, s(v), 0); }));
    const w = `v eni sekundi prej ${f2(p.prej.pen1)} m, zdaj ${f2(p.zdaj.pen1)} m v tramvaju; ${f2(p.zdaj.lat)} m od sredine`;
    if (N) check('Nova: tramvaj pelje proti mestu: rešeni avto se mu umakne', p.prej.pen === 0 && p.prej.pen1 > 0.3 && dobro(p.zdaj) && p.zdaj.pen1 === 0, w);
    else check('Klasična: tramvaj pelje proti mestu, mesto je še prosto: enako kot prej', enako(p), w);
    // aside < 0: mimo tramvaja, naprej. Stoji tam kdo, gre rešeni avto ob njega, nazaj k tramvaju pa nikoli; razdalja v dirki je mesto na cesti
    const mimo = (lege) => par(prizor('zurich', { opts: { numAI: 6, playerGrid: 2, traffic: true } }, (r, P) => { const s = Math.round(ravnina(r.track)), m = mesto(r.track, s + 60); r.tf.trams.aside = () => -60; postavi(r, P, s, 0); lege(m).forEach((lat, k) => postavi(r, ai(r)[k], s + 60, lat)); }));
    const q = mimo((m) => [m]), z = mimo((m) => [-5, -2.5, 0, 2.5, 5].map(x => x + m));
    check(`${ime}: mimo tramvaja stoji avto: rešeni avto gre ob njega, razdalja je mesto na cesti`, q.prej.pen > 1 && q.zdaj.pen === 0 && q.zdaj.rob > 0.2 && Math.abs(q.zdaj.nazaj + 60) < 1.5 && Math.abs(q.zdaj.dd + q.zdaj.nazaj) < 0.1, `${opis(q)}; razdalja ${f2(q.zdaj.dd)} m`);
    check(`${ime}: mimo tramvaja ni prostora: ne gre nazaj k njemu, enako kot prej`, z.prej.pen > 1 && enako(z), opis(z));
  }

  // 3. kdo se ne šteje: avto na nadvozu, avto, ki pada čez rob, avto, ki je v boksih samo privid
  const brez = (kaj, tid, f) => check(`${ime}: ${kaj} ne zasede mesta`, enako(par(prizor(tid, {}, f))));
  brez('avto na nadvozu nad cesto', 'sacalobra', (r, P) => { const T = r.track, K = T.cross[0], lo = Math.round(K.lo), up = Math.round(K.up); postavi(r, P, lo * T.ds + 0.1, 0); postavi(r, ai(r)[0], up * T.ds + 0.1, 0); postavi(r, ai(r)[1], up * T.ds + 6, 0); });
  brez('avto, ki pada čez rob,', 'jezero', (r) => { postavi(r, ai(r)[0], S0, na(r)).fall = { t: 0 }; });
  brez('privid v boksih', 'jezero', (r) => { postavi(r, ai(r)[0], S0, na(r)).pitG = true; });

  // 4. kdo prihaja od zadaj: v Novi sekundo miru, v Klasični vožnja brez dotika ostane enaka
  { const q = par(prizor('jezero', {}, (r) => { postavi(r, ai(r)[0], S0 - 24, na(r), 38); })), t = par(prizor('jezero', {}, (r, P) => { const X = ai(r)[0]; postavi(r, X, S0, na(r) + (P.m.wid + X.m.wid) / 2 + 0.1); }));
    const o = `v eni sekundi prej ${f2(q.prej.pen1)} m, zdaj ${f2(q.zdaj.pen1)} m v drugem`;
    if (N) { check('Nova: avto prihaja od zadaj s 137 km/h: rešeni avto se mu umakne', q.prej.pen === 0 && q.prej.pen1 > 0.5 && dobro(q.zdaj) && q.zdaj.pen1 === 0, o); check('Nova: tik ob mestu (10 cm) stoji avto: rešeni avto dobi več prostora', dobro(t.zdaj) && !enako(t)); }
    else { check('Klasična: avto prihaja od zadaj, mesto je še prosto: isto kot prej', q.prej.pen === 0 && enako(q), o); check('Klasična: tik ob mestu (10 cm) stoji avto: isto kot prej', t.prej.pen === 0 && enako(t)); } }

  // 5. meje: ne čez črto nazaj, ne pod začetek odprte ceste, polna cesta
  const pregrada = (r, s) => { ai(r).slice(0, 6).forEach((c, k) => postavi(r, c, s, -6.5 + 2.6 * k)); };
  { const q = par(prizor('jezero', { opts: { numAI: 7 } }, (r, P) => { postavi(r, P, 4, 0); pregrada(r, 4); })), z = par(prizor('jezero', { opts: { numAI: 7 } }, (r, P) => { postavi(r, P, 60, 0); pregrada(r, 60); })), a = par(prizor('kudowa', {}, (r, P) => { postavi(r, P, 9, 0); postavi(r, ai(r)[0], 9, -1.7); postavi(r, ai(r)[1], 9, 1.7); }));
    check(`${ime}: tik za črto je vsa širina zasedena: ne gre čez črto nazaj, ostane kot prej`, q.prej.pen > 0.5 && enako(q));
    check(`${ime}: ista pregrada sredi kroga: prvo prosto mesto za njo`, z.prej.pen > 0.5 && dobro(z.zdaj) && z.zdaj.nazaj > 3, opis(z));
    check(`${ime}: začetek odprte ceste: nikoli pod začetek`, a.zdaj.race.track.idx(a.zdaj.c.q.s) >= 3 && a.zdaj.dd < 0.01 && !a.zdaj.nan); }   // (isto mesto: na vzorec ceste poravnan do 1 mm naprej)
  { const q = par(prizor('jezero', { opts: { playerModel: M('cisterna'), fieldModel: M('cisterna') } }, (r) => { ai(r).forEach((c, k) => postavi(r, c, S0 + 2 - 12 * k, 6, 0, Math.PI / 2)); }));
    check(`${ime}: vlačilec, 50 m ceste zapirajo drugi vlačilci počez: ni prostora, ostane kot prej`, q.prej.pen > 0.5 && enako(q)); }

  // 6. gneča: dvanajst avtov na 32 m ceste, naključno po širini, smeri in hitrosti; reševanje iz zastoja (jam) in z gumbom
  { let prej = 0, zdaj = 0, slabo = 0, gor = 0, enk = 0, max = 0; const n = 40;
    for (let k = 1; k <= n; k++) {
      const sestavi = prizor('jezero', { opts: { numAI: 11, playerGrid: 6 } }, (r, P) => { const R = SIM.seeded(1000 * k + 7); for (let j = 0; j < 9; j++) R(); for (const c of r.cars) if (c !== P) postavi(r, c, S0 - 24 + 32 * R(), (R() * 2 - 1) * 6, R() < 0.5 ? 0 : 25 * R(), (R() - 0.5) * (R() < 0.3 ? 3 : 0.4)); return k & 1 ? P : ai(r)[k % 11]; }), q = par(sestavi, !(k & 1)), z = q.zdaj;
      if (q.prej.pen > 0) prej++; if (z.pen > 0) zdaj++; if (z.napaka || z.nan || z.krog !== 0 || z.nazaj > 53 || z.nazaj < -0.3 || !z.polja) slabo++; if (z.dd > 0) gor++; if (k % 8 === 0 && resi(sestavi, !(k & 1), false).stanje === z.stanje) enk++; max = Math.max(max, z.nazaj);
    }
    check(`${ime}: gneča, ${n} reševanj: nihče ne pristane v drugem, pot nikoli ne zraste`, prej > n / 4 && zdaj === 0 && slabo === 0 && gor === 0 && enk === n / 8, `prej ${prej}, zdaj ${zdaj}; največ ${f2(max)} m nazaj`); }

  // 7. različice trkov 1–5 in dirka brez nastavitve trkov: vedno običajno mesto
  { const sl = []; for (const cv of [1, 2, 3, 4, 5, null]) { const q = par(prizor('jezero', { cv }, (r) => { postavi(r, ai(r)[0], S0 - 1, na(r)); })); if (!(q.prej.pen > 0.5 && enako(q))) sl.push(cv); }
    check(`${ime}: različice trkov 1–5 in brez nastavitve: mesto ostane kot prej, tudi če je zasedeno`, !sl.length, sl.join()); }
}

const failed = checks.filter(c => !c).length;
console.log(`\n${checks.length - failed}/${checks.length} ok`);
process.exit(failed ? 1 : 0);
