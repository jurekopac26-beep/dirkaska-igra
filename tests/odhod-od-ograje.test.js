// Odhod od ograje po udarcu (nadgradnja trkov, js/trki/drsenje.js »Odhod po udarcu«, jedro ogd): v načinu trkov »Realistična« avto po
// poševnem udarcu brez volana dobi dva sunka (sprednji vogal, nato rep), zadrži odmik od ograje in gre z rahlo obrnjenim nosom stran od
// nje, v Klasični in v Novi fiziki enako. Prej je pri 60 km/h ob njej drsel do konca, pri 100 km/h odšel pod 0,1 do 4 stopinjami, v Novi
// fiziki pa ga je gume niso spustile. Meje so iz resničnih trkov (docs/trki-realizem.md: preizkusi pregrad, posnetki trkov pri poševnem
// udarcu): beton 20-25° pri 100 km/h: ostane 72-88 % hitrosti, odhod 3-10°; jeklo: 45-70 %, dotik 0,3-0,6 s; 5-10°: odhod 0-3°; odhod
// pod 60 % vpadnega kota; drugi sunek 0,15-0,3 s za prvim. Volan med odhodom deluje, pravokoten udarec, drugi načini trkov in stanje po
// place() in popravilu ostanejo, kot so bili. Tudi počasen dotik ostane, kot je bil: pod 5 m/s okna ni, od 10 do 50 km/h pa avto
// voznika, ki zavije stran, uboga kot brez okna. V begu pred policijo okna ni (osi gum tam ne vozita): lov je do zadnje števke enak.
//   node tests/odhod-od-ograje.test.js
// @run 20 s
// @run with ^js/trki/(drsenje|snovi)\.js$
'use strict';
const { coreSource } = require('./lib/core.js');
const SIM = require('./lib/sim.js');
const nalozi = () => new Function('module', 'exports', 'require', coreSource() + '\n;return { C: Core, S: TRKI_DRSENJE };')({ exports: {} }, {}, require);
const { C, S } = nalozi(), O = S.odhod, DT = SIM.DT, D = 180 / Math.PI;

const checks = [];
function check(name, cond, detail) { checks.push(!!cond); console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${detail ? '  ' + detail : ''}`); }
const f1 = (v) => (v == null ? '-' : v.toFixed(1)), f2 = (v) => (v == null ? '-' : v.toFixed(2)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const JEKLO = 0, BETON = 1, GUME = 2, IME = ['jeklo', 'beton', 'gume'];

// ravna cesta z ograjo iz ene snovi na obeh straneh
const proge = {};
function cesta(sn) { if (proge[sn]) return proge[sn];
  const p = [], r = Math.PI / 180, L = 1600, R = 220;
  for (let x = 0; x < L; x += 100) p.push([x, 0]); for (let a = -90; a < 90; a += 15) p.push([L + R * Math.cos(a * r), R + R * Math.sin(a * r)]);
  for (let x = L; x > 0; x -= 100) p.push([x, 2 * R]); for (let a = 90; a < 270; a += 15) p.push([R * Math.cos(a * r), R + R * Math.sin(a * r)]);
  const T = new C.Track({ id: 'odhod-oval', name: 'Ravnina, Preizkus', halfWidth: 6, points: p, startX: 50, edgeBar: 4, walls: [[100, 1400, 1, -1.5, 20], [100, 1400, -1, -1.5, 20]] });
  T.ogl = new Int8Array(T.N).fill(sn); T.ogr = new Int8Array(T.N).fill(sn); return proge[sn] = T; }

// en avto sam, v ograjo pod kotom kot (°) s hitrostjo kmh, brez plina in volana; volan: + stran od ograje, od prvega dotika naprej;
// plin: od prvega dotika naprej, pred njim polovica.
// ost: delež hitrosti ob odhodu; izh: smer vožnje ob odhodu (° stran od ograje); nos: nos 0,1 s po odhodu (° stran od ograje); stik: čas ob
// ograji (s); odhod: 0,45 s brez dotika; rep: čas drugega sunka, ki ga dajo zadnji vogali (s za prvim); prost: odmik najbližjega vogala po 2 s
function trk(o) {
  const cv = o.cv == null ? 6 : o.cv, side = o.side || 1, v = o.kmh / 3.6, a = o.kot / D, T = cesta(o.sn), dt = o.dt || DT;
  Math.random = SIM.seeded(20261225); C.setTest({ cv });
  const race = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 99, playerModel: C.MODELS.find(m => m.id === (o.avto || 'rally')), assist: 2, seed: 9, difficulty: 1, damage: 2, phys: o.phys || 'cs' });
  race.start(); const c = race.player, M = c.m, i = Math.round(600 / T.ds), B = side > 0 ? T.br[i] : T.bl[i];
  const d0 = side * (B - 0.3 - (M.len / 2 * Math.sin(a) + M.wid / 2 * Math.cos(a))), h = T.hd[i] + side * a;
  c.place(T.px[i] + T.nx[i] * d0, T.pz[i] + T.nz[i] * d0, h); c.locked = false; c.steer = c.inSteer = c.inThr = c.inBrk = c.inHand = 0; c.digitalSteer = true;
  c.vx = Math.cos(h) * v; c.vz = Math.sin(h) * v; for (let g = 1; g <= M.gears.length; g++) { c.gear = g; if (v / M.rw * M.gears[g - 1] * M.final * 9.5493 < M.redline * 0.9) break; }
  T.query(c.x, c.z, -1, c.q); if (o.beg) c.ck = { m: M.mass + 90, gl: 0, glT: 1 };   // (beg: avto v begu pred policijo, kot ga postavi jedro)
  const ax = -side * T.nx[i], az = -side * T.nz[i], tx = T.tx[i], tz = T.tz[i], q = {}, rec = []; let k0 = -1, v0 = 0;
  const prost = () => { const ch = Math.cos(c.h), sh = Math.sin(c.h); let m = 1e9; for (const p of c.corners) { const Q = T.query(c.x + p[0] * ch - p[1] * sh, c.z + p[0] * sh + p[1] * ch, c.q.i, q); m = Math.min(m, (side > 0 ? Q.br : Q.bl) - side * Q.d); } return m; };
  for (let k = 0; k < Math.round((o.sek || 3.2) / dt); k++) {
    c.inSteer = k0 >= 0 ? -side * (o.volan || 0) : 0; c.inThr = (o.plin || 0) * (k0 >= 0 ? 1 : 0.5); c.steer += C.clamp(c.inSteer - c.steer, -10 * dt, 10 * dt);
    c.step(dt, T); const p = Math.hypot(c.vx, c.vz), vn0 = c.vx * ax + c.vz * az, w0 = c.w; c.wallX = NaN; C.wallCollide(c, T, true); T.query(c.x, c.z, c.q.i, c.q);
    const dotik = !Number.isNaN(c.wallX); if (dotik && k0 < 0) { k0 = k; v0 = p; }
    // (rep: ograja da odmik in z njim zasuk nosu nazaj proti ograji, torej je sila za težiščem)
    rec.push({ dotik, x: c.x, z: c.z, v: Math.hypot(c.vx, c.vz), vn: c.vx * ax + c.vz * az, vt: c.vx * tx + c.vz * tz, dv: c.vx * ax + c.vz * az - vn0, dw: -side * (c.w - w0) * D, nos: -side * wrap(c.h - T.hd[i]) * D, w: -side * c.w * D, m: 0 });
    if (k0 >= 0) rec[k].m = prost(); c.hitWall = 0; c.hitCar = 0; c.fxWall = 0;
  }
  let kL = -1, rep = null; const n45 = Math.round(0.45 / dt);
  for (let k = k0, last = k0; k < rec.length; k++) { if (rec[k].dotik) last = k; else if (k - last >= n45) { kL = last; break; } }
  for (let k = k0 + 1; k <= (kL < 0 ? rec.length - 1 : kL); k++) if (rec[k].dv > 0.25 && rec[k].dw < -2) { rep = (k - k0) * dt; break; }
  const L = rec[kL < 0 ? rec.length - 1 : kL], po = (t) => rec[Math.min(rec.length - 1, k0 + Math.round(t / dt))], N = rec[Math.min(rec.length - 1, kL + Math.round(0.1 / dt))];
  return { odhod: kL >= 0, ost: L.v / v0, izh: kL >= 0 ? Math.atan2(L.vn, L.vt) * D : null, nos: kL >= 0 ? N.nos : null, stik: kL >= 0 ? (kL - k0 + 1) * dt : null, rep, prost: po(2).m, prost1: po(1).m, rec, k0,
    stanje: JSON.stringify(rec.map(r => [r.x, r.z, r.v, r.w])), nan: rec.some(r => !(r.x === r.x && r.w === r.w)), avto: c, dirka: race };
}
const opis = (r) => (r.odhod ? `${(r.ost * 100).toFixed(0)} %, ${f1(r.izh)}° po ${f2(r.stik)} s, rep ${f2(r.rep)} s, po 2 s ${f1(r.prost)} m stran` : `ostane ob njej (${(r.ost * 100).toFixed(0)} %)`);
const brezOkna = (fn) => { const t = O.T; O.T = 0; try { return fn(); } finally { O.T = t; } };   // (isto jedro, okno po udarcu se nikoli ne odpre)

// ---- modul: okno po udarcu
{ const nov = (v) => ({ vx: v, vz: 0, ogd: { t: 0, g: 0, F: 0, w: 0, x: 0, z: 0, k: 0, n: 0 } }), c = nov(30), o = c.ogd;
  check('modul: nastavitve odhoda so v razumnih mejah (okno 0,5-1 s, bočna sila gum do 1 g)', O.T >= 0.5 && O.T <= 1 && O.T1 > 0 && O.T1 < O.T && O.G > 0 && O.A > 0 && O.A <= 9.81 && O.o1 > O.o0);
  S.udarec(c, 0, 1, false); const a = o.t, zac = S.okno(c), caka = S.rep(c); S.stik(c);
  let pada = true, p = 1; for (let k = 0; k < Math.ceil(O.T * 120) + 2; k++) { S.tek(c, 1 / 120); S.stik(c); const u = S.okno(c); if (u > p + 1e-12) pada = false; p = u; if (k === 20) S.udarec(c, 0, 1, true); }
  check('modul: prvi udarec odpre okno, okno zvezno ugasne', a === O.T && zac === 1 && caka && pada && p === 0 && o.t === 0 && o.n === 1);
  S.udarec(c, 0, 1, false); const zaprto = o.t === 0; for (let k = 0; k < Math.ceil(O.G * 120) + 1; k++) S.tek(c, 1 / 120); S.udarec(c, 0, 1, false);
  check('modul: drsenje ob ograji okna ne odpre znova, šele udarec po odhodu od nje', zaprto && o.t === O.T);
  for (let k = 0; k < Math.floor((O.T - 0.1) * 120); k++) S.tek(c, 1 / 120); const pred = o.t; S.udarec(c, 0, 1, true); const po = o.t; for (let k = 0; k < 12; k++) S.tek(c, 1 / 120); const p2 = o.t; S.udarec(c, 0, 1, true);
  check('modul: pozen prvi udarec repa okno podaljša na T2, naslednji ne več', pred < O.T2 && po === O.T2 && p2 < po && o.t === p2, `${f2(pred)} s -> ${f2(po)} s, nato ${f2(p2)} s -> ${f2(o.t)} s`);
  const moc = [0, O.vp, (O.vp + O.vk) / 2, O.vk, 60].map(v => { const a = nov(v); S.udarec(a, 0, 1, false); return S.okno(a); });
  check('modul: dotik do vp okna ne odpre, med vp in vk ga odpre delno, od vk vsega', O.vp > 0 && O.vk > O.vp && O.vk <= 10 && moc[0] === 0 && moc[1] === 0 && moc[2] > 0.2 && moc[2] < 0.8 && moc[3] === 1 && moc[4] === 1, moc.map(f2).join(' / '));
  const pol = nov((O.vp + O.vk) / 2); S.udarec(pol, 0, 1, false); const m0 = S.okno(pol); pol.vx = 60; S.tek(pol, 1 / 120); const m1 = S.okno(pol); pol.vx = O.vp; S.tek(pol, 1 / 120);
  check('modul: hitrejša vožnja odprtega okna ne okrepi, ustavljanje ga zapre', m0 > 0 && m1 === m0 && S.okno(pol) === 0 && pol.ogd.t === 0, `${f2(m0)} -> ${f2(m1)} -> ${f2(S.okno(pol))}`);
  const gol = {}; let ok = true; try { S.udarec(gol, 0, 1, true); S.stik(gol); ok = !S.rep(gol) && Object.keys(gol).length === 0; } catch (e) { ok = false; } check('modul: avto brez stanja odhoda ostane nedotaknjen', ok); }

// ---- odhod, obe fiziki, tri snovi, 5 do 25°
for (const phys of ['cs', 'nova']) {
  const ime = phys === 'cs' ? 'Klasična' : 'Nova', R = {}, vsi = [];
  for (const sn of [BETON, JEKLO]) for (const kot of [5, 10, 20, 25]) for (const kmh of [60, 100]) vsi.push(R[`${sn}/${kot}/${kmh}`] = Object.assign(trk({ sn, kot, kmh, phys }), { ime: `${IME[sn]} ${kot}°/${kmh}`, kot, kmh, sn }));
  const slabi = (fn) => vsi.filter(r => !fn(r)).map(r => `${r.ime}: ${opis(r)}`).join('; ');
  let s = slabi(r => r.odhod && !r.nan && r.izh > 0); check(`${ime}, beton in jeklo, 5-25° pri 60 in 100 km/h: avto brez volana ograjo zapusti`, !s, s);
  s = slabi(r => r.odhod && r.izh < 0.6 * r.kot && r.nos > 0 && r.nos < 10); check(`${ime}: odhod pod 60 % vpadnega kota, nos rahlo stran od ograje (0-10°)`, !s, s);
  s = slabi(r => r.kot > 10 || r.izh <= 3); check(`${ime}: rahel dotik 5-10°: odhod do 3°`, !s, s);
  s = slabi(r => r.kot > 10 || r.ost > (r.sn === BETON ? 0.88 : 0.82)); check(`${ime}: rahel dotik 5-10°: ostane vsaj 88 % hitrosti ob betonu, 82 % ob jeklu`, !s, s);
  s = slabi(r => r.prost > 0.1); check(`${ime}: 2 s po udarcu je avto stran od ograje (se ne vrne nanjo)`, !s, s);
  s = slabi(r => r.stik <= 0.6); check(`${ime}: dotik traja do 0,6 s`, !s, s);
  const b = [20, 25].map(k => R[`${BETON}/${k}/100`]), j = [20, 25].map(k => R[`${JEKLO}/${k}/100`]);
  check(`${ime}, beton 20-25° pri 100 km/h: ostane 72-88 % hitrosti, odhod 3-10°`, b.every(r => r.ost >= 0.72 && r.ost <= 0.88 && r.izh >= 3 && r.izh <= 10), b.map(opis).join('; '));
  check(`${ime}, jeklo 20-25° pri 100 km/h: ostane 45-72 % hitrosti, odhod 2-15° (resnični 5-20°, odprto), dotik 0,2-0,6 s`, j.every(r => r.ost >= 0.45 && r.ost <= 0.72 && r.izh >= 2 && r.izh <= 15 && r.stik >= 0.2 && r.stik <= 0.6), j.map(opis).join('; '));
  check(`${ime}: dva sunka, rep zadene 0,1-0,3 s za sprednjim vogalom (20-25° pri 100 km/h)`, b.concat(j).every(r => r.rep != null && r.rep >= 0.1 && r.rep <= 0.3), b.concat(j).map(r => `${r.ime} ${f2(r.rep)} s`).join(', '));
  const g = [10, 15, 20].map(kot => trk({ sn: GUME, kot, kmh: 100, phys }));
  check(`${ime}, gume 10-20° pri 100 km/h: avto ograjo zapusti`, g.every(r => r.odhod && r.izh > 0), g.map(opis).join('; '));
  const gh = [10, 20].map(kot => trk({ sn: GUME, kot, kmh: 200, phys }));
  check(`${ime}, gume 10 in 20° pri 200 km/h: avto se ob njih ne zavrti z nosom v ograjo (do 30°) in se ne ustavi`, gh.every(r => !r.nan && r.ost > 0.25 && r.rec.slice(r.k0 + 6).every(x => x.nos > -30)), gh.map(r => `${opis(r)}, nos najdlje v ograji ${f1(-Math.min(...r.rec.slice(r.k0 + 6).map(x => x.nos)))}°`).join('; '));
  // volan med odhodom: + stran od ograje, - v ograjo
  const V = [0.5, 0, -0.5].map(volan => trk({ sn: BETON, kot: 20, kmh: 100, phys, volan }));
  check(`${ime}: volan med odhodom deluje (stran od ograje dlje, v ograjo bližje kot brez volana)`, V[0].prost1 > V[1].prost1 + 0.1 && V[2].prost1 < V[1].prost1 - 0.1, V.map(r => f2(r.prost1) + ' m').join(' / ') + ' po 1 s');
  const l = trk({ sn: BETON, kot: 20, kmh: 100, phys, side: -1 }), d = R[`${BETON}/20/100`];
  check(`${ime}: leva ograja kot desna`, l.odhod && Math.abs(l.izh - d.izh) < 0.5 && Math.abs(l.ost - d.ost) < 0.01, `${f2(l.izh)}° : ${f2(d.izh)}°`);
  const k60 = trk({ sn: BETON, kot: 20, kmh: 100, phys, dt: 1 / 60 });
  check(`${ime}: 60 in 120 korakov na sekundo podobno (odhod na 2°, hitrost na 4 %)`, k60.odhod && Math.abs(k60.izh - d.izh) < 2 && Math.abs(k60.ost - d.ost) < 0.04, `${f1(k60.izh)}° ${(k60.ost * 100).toFixed(0)} % : ${f1(d.izh)}° ${(d.ost * 100).toFixed(0)} %`);
  // počasen dotik: volan in plin peljeta avto stran kot brez okna
  const poc = () => [JEKLO, BETON].map(sn => [5, 10].map(kmh => trk({ sn, kot: 15, kmh, phys, volan: 0.5, sek: 1.5 }).stanje).join()).join();
  check(`${ime}: dotik s 5 in 10 km/h (pod 5 m/s) do zadnje števke kot brez okna`, poc() === brezOkna(poc));
  const obrat = (r) => r.rec[r.k0 + Math.round(0.9 / DT)].nos - r.rec[r.k0].nos, pp = [[JEKLO, 10], [JEKLO, 15], [BETON, 10], [BETON, 15]], ob = () => pp.map(([sn, kmh]) => obrat(trk({ sn, kot: 15, kmh, phys, volan: 1, plin: 0.6, sek: 2.2 })));
  const oz = ob(), ob0 = brezOkna(ob);
  check(`${ime}: dotik z 10 in 15 km/h, volan stran in plin: po 0,9 s obrnjen od ograje vsaj 75 % toliko kot brez okna`, oz.every((v, j) => ob0[j] > 20 && v > 0.75 * ob0[j]), oz.map((v, j) => `${IME[pp[j][0]]} ${pp[j][1]}: ${f1(v)}° : ${f1(ob0[j])}°`).join(', '));
  // vožnja ob ograji s 20-50 km/h: ko voznik sam obrne volan stran, ga avto uboga kot brez okna
  const hh = [20, 30, 40, 50], uboga = () => [JEKLO, BETON].map(sn => hh.map(kmh => { const r = trk({ sn, kot: 10, kmh, phys, volan: 1, plin: 0.6, sek: 2.6 }); return r.rec[r.k0 + Math.round(1.5 / DT)].nos - r.rec[r.k0].nos; })).flat();
  const uz = uboga(), ub = brezOkna(uboga);
  check(`${ime}: dotik z 20 do 50 km/h, volan stran in plin: po 1,5 s obrnjen od ograje vsaj 85 % toliko kot brez okna`, uz.every((v, j) => ub[j] > 40 && v > 0.85 * ub[j]), uz.map((v, j) => `${IME[j < 4 ? JEKLO : BETON]} ${hh[j % 4]}: ${f1(v)}° : ${f1(ub[j])}°`).join(', '));
  // beg pred policijo: avti tam po udarcu v ograjo vozijo kot prej, okna zanje ni (ne pol okna: sunek repa in zasuk brez gum)
  const beg = () => [[BETON, 20, 100], [JEKLO, 20, 100], [BETON, 10, 60]].map(([sn, kot, kmh]) => trk({ sn, kot, kmh, phys, beg: true, volan: 0.5, plin: 0.5, sek: 2 }).stanje).join();
  check(`${ime}: v begu pred policijo do zadnje števke kot brez okna`, beg() === brezOkna(beg));
  // čelni udarec: odboj in ustavitev ostaneta
  const c1 = [60, 100].map(kmh => trk({ sn: BETON, kot: 90, kmh, phys, sek: 1.2 }).stanje).join(), c0 = brezOkna(() => [60, 100].map(kmh => trk({ sn: BETON, kot: 90, kmh, phys, sek: 1.2 }).stanje).join());
  check(`${ime}: pravokoten udarec pri 60 in 100 km/h do zadnje števke kot brez okna`, c1 === c0);
}

// ---- drugi načini trkov in ponastavitev
{ const vsi = () => [1, 2, 3, 4, 5].map(cv => [JEKLO, BETON].map(sn => trk({ sn, kot: 20, kmh: 100, cv }).stanje).join()).join();
  check('načini trkov 1-5: do zadnje števke kot brez okna, okno se ne odpre', vsi() === brezOkna(vsi) && [1, 2, 3, 4, 5].every(cv => { const o = trk({ sn: BETON, kot: 20, kmh: 100, cv, sek: 0.5 }).avto.ogd; return o.t === 0 && o.n === 0; }));
  const r = trk({ sn: BETON, kot: 20, kmh: 100, sek: 0.3 }), c = r.avto, odprto = c.ogd.t > 0; c.place(c.x, c.z, c.h); const p = c.ogd.t === 0 && c.ogd.g === 0 && c.ogd.n === 0;
  c.ogd.t = 0.4; c.ogd.n = 1; r.dirka.repairCar(c); check('okno po udarcu pobrišeta place() in popravilo', odprto && p && c.ogd.t === 0 && c.ogd.n === 0); }

const failed = checks.filter(c => !c).length;
console.log(`\n${checks.length - failed}/${checks.length} ok`);
process.exit(failed ? 1 : 0);
