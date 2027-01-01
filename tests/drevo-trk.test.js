// Drevo in steber ob cesti (nadgradnja trkov: js/data/ovire.js, jedro Track.ovire, ovStik v wallCollide): v načinu trkov »Realistična« so
// debla in stebri, ki jih svet nariše in jih avto doseže, trdni, v Klasični in v Novi fiziki enako. Prej je šel avto skoznje. Naravnost ga
// deblo ustavi z odbojem nekaj km/h, zadeto s strani čela ga zavrti okoli sebe, oplaz ga ne ujame, pri 200 km/h (korak je 0,46 m) ga ne
// preskoči. Vožnja brez dotika, druge različice trkov in proge brez vnosa ostanejo do bita enake.
//   node tests/drevo-trk.test.js
// @run 30 s
// @run with ^js/(core\.js|data/ovire\.js)$|^tools/trki/ovire\.js$|^js/(tracks|world-)[^.]*(killar|harju|katu|tapini|ghoufi)
'use strict';
const { coreSource } = require('./lib/core.js');
const SIM = require('./lib/sim.js');
const { C, V } = new Function('module', 'exports', 'require', coreSource() + '\n;return { C: Core, V: OVIRE_DATA };')({ exports: {} }, {}, require), DT = SIM.DT, D = 180 / Math.PI;
const checks = [];
function check(name, cond, detail) { checks.push(!!cond); console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${detail ? '  ' + detail : ''}`); }
const f1 = (v) => (v == null ? '-' : v.toFixed(1)), IME = { cs: 'Klasična', nova: 'Nova' }, STOPNJE = ['0', '1', '2', '0r', '1r', '2r'];

// ---- podatek ----
const stvari = (T) => { const s = new Set(); if (T.ovr) for (const L of T.ovr.values()) for (const o of L) s.add(o); return [...s]; };
const proge = {};
for (const id of Object.keys(V.proge)) {
  const d = C.TRACKS.find(t => t.id === id), e = V.proge[id], T = d && (proge[id] = new C.Track(d)); if (!T) { check(`${id}: proga obstaja`, false); continue; }
  check(`${id}: ni zamrznjena, vnos je izmerjen na tej progi (${e.n} vzorcev)`, !d.test && !d.pending && e.n === T.N, `Track.N ${T.N}`);
  // (17 m: doseg je 15 m, parkirano vozilo na Ghoufiju pa je zapisano celo, tudi del, ki je dlje)
  let n = 0, blizu = 1e9, dalec = 0, r0 = 9, r1 = 0; const q = {}, st = {};
  for (const s of STOPNJE) { T.ovire(s); const L = stvari(T); st[s] = L.length; for (const o of L) { n++; T.query(o.x, o.z, -1, q); const w = q.k >= 0 ? T.w : T.wa ? T.wa[q.i] : T.w; blizu = Math.min(blizu, Math.abs(q.d) - o.r - w); dalec = Math.max(dalec, Math.abs(q.d) - w); r0 = Math.min(r0, o.r); r1 = Math.max(r1, o.r); } }
  check(`${id}: vsaka stvar je vsaj 0,5 m od asfalta, v dosegu avta in debela kot deblo ali steber`, n > 0 && blizu > 0.48 && dalec < 17 && r0 >= 0.03 && r1 <= 1, `po stopnjah ${STOPNJE.map(s => s + ': ' + st[s]).join(', ')}; najbližja ${blizu.toFixed(2)} m od asfalta, polmeri ${r0.toFixed(2)}-${r1.toFixed(2)} m`);
  T.ovire('2');
}
check('killar: drevesa so na vsaki stopnji grafike druga (igra jedru pove stopnjo)', !!proge.killar && (() => { const p = (s) => { proge.killar.ovire(s); return stvari(proge.killar).map(o => o.x + ',' + o.z).sort().join(); }, a = STOPNJE.map(p); proge.killar.ovire('2'); return new Set(a).size === STOPNJE.length; })());
{
  const id = Object.keys(V.proge)[0], d = C.TRACKS.find(t => !t.test && !t.pending && !V.proge[t.id]), e = V.proge[id], n = e.n, brez = new C.Track(d).ovr;
  e.n = n + 1; const T = proge[id]; T.ovire('2'); const napacen = T.ovr; e.n = n; T.ovire('2');
  check('proga brez vnosa in vnos z drugim številom vzorcev: nobene stvari', brez === null && napacen === null && T.ovr instanceof Map);
}

// ---- en avto na ravnini, deblo 20 m naprej od vzorca i0 ----
const p = [], rd = Math.PI / 180, LL = 1600, RR = 220;
for (let x = 0; x < LL; x += 100) p.push([x, 0]); for (let a = -90; a < 90; a += 15) p.push([LL + RR * Math.cos(a * rd), RR + RR * Math.sin(a * rd)]);
for (let x = LL; x > 0; x -= 100) p.push([x, 2 * RR]); for (let a = 90; a < 270; a += 15) p.push([RR * Math.cos(a * rd), RR + RR * Math.sin(a * rd)]);
const T = new C.Track({ id: 'drevo-oval', name: 'Ravnina, Preizkus', halfWidth: 14, points: p, startX: 50 }), i0 = Math.round(600 / T.ds);
// kmh, zam: odmik debla od sredine čela (+ levo od smeri vožnje), r: polmer, faza: začetni razmik (m; druga lega v koraku), kot: smer vožnje glede
// na nos (°), brez: brez debla, pit: duh ob boksih. -> udarec (m/s), naprej: hitrost v prvotni smeri 0,05 s po udarcu (km/h), skok: največji
// premik lege v enem dotiku (m), v: deblo v obrisu avta (m, + noter), zasuk (°), wmax (°/s), stik (s), pred: kako daleč je sredina avta od debla
// Nova ima od M5 mehak stik: pločevina se mečka 0,05 do 0,15 s, zato je naprej izmerjen 0,2 s po dotiku; not: deblo čez zmečkano pločevino,
// glob: deblo v prvotnem obrisu. stk: 0 = cel sunek v enem koraku kot do M4. plin: avto po trku sili v deblo. kot: 180 = z zadkom, 90 = z bokom
// w: vrtenje pred trkom (rad/s), vnos: volan, plin, zavora po dotiku, dirka: promet, splet (tf, remotes), ck: policija; sunek: kolikor avto v enem
// koraku prestavi deblo, brez poti, ki jo naredi hitrost (m)
const kov = (c, x, z) => Math.max(...[0, 4, 2, 6].map(f => C.kZm(c, f, x, z)));
function trk(o) {
  const R0 = Math.random, KR = C.KV.real, S0 = KR.stk, meh = o.phys === 'nova' && o.stk !== 0; if (o.stk != null) KR.stk = o.stk; C.setTest({ cv: o.cv == null ? 6 : o.cv }); Math.random = SIM.seeded(20261225);
  try {
    const h = T.hd[i0], r = o.r || 0.25, ux = Math.cos(h), uz = Math.sin(h), tx = Math.round((T.px[i0] + ux * 20) * 100) / 100, tz = Math.round((T.pz[i0] + uz * 20) * 100) / 100;
    V.proge['drevo-oval'] = { n: T.N, o: o.brez ? [] : [[Math.round(tx * 100), Math.round(tz * 100), r * 100]] }; T.ovire('2');
    const race = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 99, playerModel: C.MODELS.find(m => m.id === (o.avto || 'rally')), assist: 2, seed: 9, difficulty: 1, damage: 2, phys: o.phys || 'cs' }); race.start();
    const c = race.player, M = c.m, v = o.kmh / 3.6, kt = (o.kot || 0) * rd, L = Math.abs(Math.cos(kt)) * M.len / 2 + Math.abs(Math.sin(kt)) * M.wid / 2 + 0.6 + (o.faza || 0), zam = o.zam || 0;
    c.place(tx - ux * L + uz * zam, tz - uz * L - ux * zam, h + kt); c.locked = false; c.steer = c.inSteer = c.inThr = c.inBrk = c.inHand = 0; if (o.pit) c.pitG = true;
    c.vx = ux * v; c.vz = uz * v; if (o.w) c.w = o.w; if (o.ck) c.ck = { m: M.mass + 90, gl: 0, glT: 1 }; const rr = o.dirka ? Object.create(race, Object.fromEntries(Object.entries(o.dirka).map(([k, value]) => [k, { value }]))) : race; for (let g = 1; g <= M.gears.length; g++) { c.gear = g; if (v / M.rw * M.gears[g - 1] * M.final * 9.5493 < M.redline * 0.9) break; }
    T.query(c.x, c.z, -1, c.q); let k0 = -1, k1 = -1, udarec = 0, naprej = null, skok = 0, not = -9, glob = -9, wmax = 0, sunek = 0; const h0 = c.h, rec = [], P = c.corners;
    for (let k = 0; k < Math.round((o.sek || 1.5) / DT); k++) {
      if (o.nazaj && k0 >= 0) { c.inThr = 0; c.inBrk = 1; } if (o.plin && k0 >= 0) { c.inThr = 1; c.inBrk = 0; } if (o.vnos && k0 >= 0) [c.inSteer, c.inThr, c.inBrk] = o.vnos;
      const b0 = [c.x, c.z, c.vx, c.vz]; c.step(DT, T); const x = c.x, z = c.z, vx = c.vx, vz = c.vz; c.wallX = NaN; C.wallCollide(c, T, true, rr, DT);
      const d = Math.hypot(c.x - x, c.z - z), nx = (c.x - x) / d, nz = (c.z - z) / d; if (d > 1e-6) sunek = Math.max(sunek, (c.x - b0[0]) * nx + (c.z - b0[1]) * nz - Math.max(0, b0[2] * nx + b0[3] * nz, vx * nx + vz * nz, c.vx * nx + c.vz * nz) * DT); T.query(c.x, c.z, c.q.i, c.q);
      if (!Number.isNaN(c.wallX)) { if (k0 < 0) k0 = k; k1 = k; udarec = Math.max(udarec, c.hitWall); skok = Math.max(skok, Math.hypot(c.x - x, c.z - z)); }
      const hx = tx - c.x, hz = tz - c.z, ch = Math.cos(c.h), sh = Math.sin(c.h), a = hx * ch + hz * sh, b = -hx * sh + hz * ch, dx = Math.max(P[2][0] - a, a - P[0][0]), dz = Math.abs(b) - Math.abs(P[0][1]);
      if (!o.brez) { const g = r - (dx > 0 && dz > 0 ? Math.hypot(dx, dz) : Math.max(dx, dz)); glob = Math.max(glob, g); not = Math.max(not, g > 0 && meh ? g - kov(c, tx, tz) : g); }
      wmax = Math.max(wmax, Math.abs(c.w) * D); if (k0 >= 0 && k === k0 + (meh ? 24 : 6)) naprej = (c.vx * ux + c.vz * uz) * 3.6; rec.push([c.x, c.z, c.h, c.vx, c.vz, c.w, c.dmg]); c.hitWall = 0; c.fxWall = 0;
    }
    return { zadet: k0 >= 0, udarec, naprej, skok, sunek, not, glob, zasuk: (c.h - h0) * D, wmax, stik: k0 < 0 ? 0 : (k1 - k0 + 1) * DT, pred: (tx - c.x) * ux + (tz - c.z) * uz, v: Math.hypot(c.vx, c.vz) * 3.6, stanje: JSON.stringify(rec), c };
  } finally { Math.random = R0; KR.stk = S0; C.setTest(null); }
}
for (const phys of ['cs', 'nova']) {
  const I = IME[phys], a = trk({ phys, kmh: 50 }), b = trk({ phys, kmh: 100 });
  check(`${I} 50 km/h naravnost v deblo: udarec polne hitrosti, odboj 2 do 7 km/h, avto obstane pred njim, brez zasuka`, Math.abs(a.udarec - 50 / 3.6) < 0.3 && a.naprej < -2 && a.naprej > -7 && a.pred > a.c.m.len / 2 && Math.abs(a.zasuk) < 0.5, `udarec ${f1(a.udarec)} m/s, odboj ${f1(-a.naprej)} km/h, ustavi se ${f1(a.pred - a.c.m.len / 2)} m pred deblom`);
  check(`${I} 100 km/h naravnost: odboj do 0,1 hitrosti`, b.naprej < 0 && b.naprej > -10, `${f1(-b.naprej)} km/h`);
  const l = trk({ phys, kmh: 60, zam: 0.5 }), d = trk({ phys, kmh: 60, zam: -0.5 }), m = trk({ phys, kmh: 60, zam: 0.25 });
  check(`${I} 60 km/h, deblo pol metra ob sredini čela: avto se zavrti okoli njega za 12 do 60°, na obe strani enako, bolj kot pri četrt metra`, Math.abs(l.zasuk) > 12 && Math.abs(l.zasuk) < 60 && Math.abs(l.zasuk + d.zasuk) < 0.5 && Math.abs(l.wmax) > Math.abs(m.wmax) + 10 && l.wmax > 60, `${f1(l.zasuk)}° in ${f1(d.zasuk)}°, največ ${f1(l.wmax)} °/s (četrt metra ${f1(m.wmax)} °/s)`);
  const W = l.c.m.wid / 2;
  for (const kmh of [60, 100]) { const o = trk({ phys, kmh, zam: W + 0.25 - 0.08 });
    check(`${I} ${kmh} km/h, oplaz z 8 cm vogala: avto gre mimo, deblo ga ne ujame`, o.zadet && o.stik <= (phys === 'nova' ? 0.2 : 0.1) && o.pred < -5 && o.naprej > kmh * 0.45, `po udarcu ${f1(o.naprej)} km/h, stik ${(o.stik * 1000).toFixed(0)} ms, po 1,5 s ${f1(-o.pred)} m za deblom`); }
  let huje = -9, skok = 0, mimo = 0, brezDotika = 0;
  for (const r of [0.11, 0.25]) for (let f = 0; f < 0.47; f += 0.06) for (const zam of [0, 0.6]) { const o = trk({ phys, kmh: 200, r, faza: f, zam, sek: 0.4 }); huje = Math.max(huje, o.not); skok = Math.max(skok, o.skok); if (o.pred < 1) mimo++; if (!o.zadet) brezDotika++; }
  check(`${I} 200 km/h, 32 leg v koraku, polmer 11 in 25 cm: nikoli skozi deblo, premik lege do 47 cm (pot enega koraka)`, mimo === 0 && brezDotika === 0 && huje < 0.12 && skok <= 0.47, `deblo najgloblje v obrisu ${(huje * 100).toFixed(0)} cm, največji premik ${(skok * 100).toFixed(0)} cm`);
  const n = trk({ phys, kmh: 40, nazaj: true, sek: 4 });
  check(`${I}: igralec se izpred debla odpelje vzvratno`, n.pred > n.c.m.len / 2 + 3, `po 4 s ${f1(n.pred - n.c.m.len / 2)} m od debla`);
  const e = trk({ phys, kmh: 50, zam: 0.5 }), P = e.c.place ? (e.c.place(e.c.x, e.c.z, 0), e.c) : e.c;
  check(`${I}: po postavitvi na cesto po trku ne ostane nič (oprijem, oznaka udarca)`, !(P.xgl > 0) && !P.xgK);
  // do bita enako: mimo debla, druge različice, duh ob boksih
  const mi = trk({ phys, kmh: 80, zam: W + 0.6 }), mb = trk({ phys, kmh: 80, zam: W + 0.6, brez: true });
  check(`${I}: vožnja 35 cm mimo debla do bita enaka vožnji brez debla`, !mi.zadet && mi.stanje === mb.stanje);
  check(`${I}: različice trkov 1 do 5 debla ne poznajo, do bita enako`, [1, 2, 3, 4, 5].every(cv => { const x = trk({ phys, kmh: 60, cv }), y = trk({ phys, kmh: 60, cv, brez: true }); return !x.zadet && x.stanje === y.stanje; }));
  const g = trk({ phys, kmh: 60, pit: true }); check(`${I}: duh ob boksih gre skozi`, !g.zadet);
}
// ---- Nova: pločevina se ob deblu mečka (M5); primerjava s stk 0 (cel sunek v enem koraku) ----
{
  const S = [['50 km/h naravnost', { kmh: 50 }], ['100 km/h naravnost', { kmh: 100 }], ['60 km/h, deblo pol metra ob sredini', { kmh: 60, zam: 0.5 }], ['60 km/h z zadkom', { kmh: 60, kot: 180 }], ['40 km/h z bokom', { kmh: 40, kot: 90 }]];
  for (const [ime, o] of S) {
    const a = trk({ phys: 'nova', ...o }), b = trk({ phys: 'nova', stk: 0, ...o }), bok = o.kot === 90;
    check(`Nova ${ime}: pločevina se mečka 0,03 do 0,2 s, deblo gre v obris in ne čez zmečkano, konec kot pri sunku v enem koraku`,
      (o.zam || (a.stik >= 0.03 && a.stik <= 0.2)) && a.glob > (bok ? 0.1 : 0.2) && a.glob < 0.75 && a.not < 0.06 && b.glob < 0.12 && Math.abs(a.naprej - b.naprej) < 1.5 && Math.abs(a.zasuk - b.zasuk) < 5,
      `stik ${(a.stik * 1000).toFixed(0)} ms, noter ${(a.glob * 100).toFixed(0)} cm (prej ${(b.glob * 100).toFixed(0)}), čez pločevino ${(a.not * 100).toFixed(0)} cm, potem ${f1(a.naprej)} km/h (${f1(b.naprej)}), zasuk ${f1(a.zasuk)}° (${f1(b.zasuk)}°)`);
  }
  for (const kmh of [50, 100]) { const a = trk({ phys: 'nova', kmh, plin: true, sek: 4 }); check(`Nova ${kmh} km/h, potem 4 s poln plin v deblo: ne gre skozi, ne pogloblja`, a.pred > 0.8 && a.not < 0.1, `sredina avta ${f1(a.pred)} m pred deblom, čez pločevino ${(a.not * 100).toFixed(0)} cm`); }
  { const rnd = SIM.seeded(1), avti = C.MODELS.filter(m => !m.semi && m.body !== 'moto').map(m => m.id), A = [];
    for (let n = 0; n < 220; n++) { const o = { avto: avti[Math.floor(rnd() * avti.length)], kmh: 30 + 130 * rnd(), kot: rnd() < 0.75 ? (rnd() * 2 - 1) * 30 : (rnd() * 2 - 1) * 180, zam: (rnd() * 2 - 1) * 1.1, r: 0.08 + 0.3 * rnd() * rnd(), w: (rnd() * 2 - 1) * 2, vnos: [rnd() < 0.5 ? rnd() * 2 - 1 : 0, rnd() < 0.3 ? 1 : 0, rnd() < 0.3 ? 1 : 0] };
      const a = trk({ phys: 'nova', sek: 1.2, ...o }); if (a.zadet) A.push([a.sunek, o.avto]); }
    const V = A.filter(x => !(x[0] < 0.15)), e = A.reduce((x, y) => (y[0] > x[0] ? y : x));
    check(`Nova: v ${A.length} naključnih trkih deblo avta v enem koraku nikoli ne prestavi za več kot 15 cm`, A.length > 180 && V.length === 0, `največ ${(e[0] * 100).toFixed(1)} cm (${e[1]})${V.length ? '; ' + V.length + ' čez mejo' : ''}`); }
  { const o = { phys: 'nova', kmh: 100, zam: 0.3, sek: 0.6 }, V = [['policija', { ck: true }], ['promet', { dirka: { tf: {} } }], ['splet', { dirka: { remotes: [1] } }]].map(([ime, q]) => [ime, trk({ ...o, ...q }), trk({ ...o, ...q, stk: 0 })]).filter(([, a, b]) => !a.zadet || a.stanje.includes('null') || a.stanje !== b.stanje || a.glob > 0.12).map(q => q[0]);
    check('Nova: pri policiji, v prometu in prek spleta je trk v deblo do zadnje števke s sunkom v enem koraku, škoda tudi', V.length === 0 && trk(o).stanje !== trk({ ...o, stk: 0 }).stanje, V.join(', ')); }
}
// ---- vsako drevo in steber na killarju (VISOKA): avto s ceste pri 100 km/h naravnost vanj, nikoli skoznje ----
if (proge.killar) {
  const K = proge.killar, L = stvari(K), q = {}; C.setTest({ cv: 6 }); let zadetih = 0, skozi = 0, prej = 0, vpr = 0;
  const race = new C.Race(K, { numAI: 0, playerGrid: 1, laps: 9, playerModel: C.MODELS[4], assist: 2, seed: 9, difficulty: 1, damage: 2, phys: 'cs' }); race.start(); const c = race.player, M = c.m;
  for (const o of L) {
    K.query(o.x, o.z, -1, q); const i = q.i, sx = -K.nx[i] * Math.sign(q.d), sz = -K.nz[i] * Math.sign(q.d), h = Math.atan2(-sz, -sx), s = M.len / 2 + o.r + 2, v = 100 / 3.6; if (q.k >= 0) continue; vpr++;
    c.place(o.x + sx * s, o.z + sz * s, h); c.locked = false; c.steer = c.inSteer = c.inThr = c.inBrk = 0; c.vx = Math.cos(h) * v; c.vz = Math.sin(h) * v; c.gear = 3; K.query(c.x, c.z, -1, c.q); let z = false;
    for (let k = 0; k < 24; k++) { c.step(DT, K); c.wallX = NaN; C.wallCollide(c, K, false, race, DT); K.query(c.x, c.z, c.q.i, c.q); if (!Number.isNaN(c.wallX) && Math.hypot(c.wallX - o.x, c.wallZ - o.z) < o.r + 0.05) z = true; c.hitWall = 0; c.fxWall = 0; }
    if (z) zadetih++; else prej++; if ((o.x - c.x) * -sx + (o.z - c.z) * -sz < 0.5) skozi++;
  }
  check(`killar: avto ne gre skozi nobeno drevo ali steber`, vpr > 100 && skozi === 0 && zadetih > vpr * 0.8, `${vpr} stvari, zadetih ${zadetih}, pred njimi ustavilo kaj drugega ${prej}, skozi ${skozi}`); C.setTest(null);
}
delete V.proge['drevo-oval'];
const ok = checks.filter(Boolean).length;
console.log(`\n${ok}/${checks.length} passed`);
process.exit(ok === checks.length ? 0 : 1);
