// Trki C4 (#1627): drsenje ob ograji, izmerjeno. Samo meritev, igre ne spreminja; fizike tu ni, vsak korak je jedrov (Race.step).
//   node tools/trki/drsenje.js                    obe tabeli: jeklo, beton, gume; način trkov Realistična, fizika Klasična
//   node tools/trki/drsenje.js --del ovinek       samo ovinek (--del ravnina: samo ravnina)
//   node tools/trki/drsenje.js --cv 1             drug način trkov (1 Simulacija ... 6 Realistična): tam so vse snovi enake
//   node tools/trki/drsenje.js --phys nova --avto titan --dt 60 --R 30,60,100
//   node tools/trki/drsenje.js --json             isti rezultati kot JSON
//   GAME_ROOT=<mapa> node tools/trki/drsenje.js   druga različica igre (prej / potem; tests/lib/core.js)
// Ovinek (odstopanje 13, docs/trki-realizem.md): preizkusni oval, polkrožni ovinek s polmerom R, zunanja ograja 1,5 m znotraj roba
//   asfalta. »po ograji«: od začetka ob zunanji ograji, poln plin, brez zavore, nos 1,7° v ograjo; »avtopilot«: jedrov voznik po cesti.
//   Od 350 m pred ovinkom do 300 m za njim, začetek 200 km/h. Merilo: po ograji ne hitreje kot po cesti (razl > 0).
// Ravnina (odstopanji 27 in 43): avto ob ravni ograji brez plina, nos 3 s rahlo (2°) v ograjo, nato 2 s stran od nje. Stolpci: hitrost
//   po 1, 2 in 3 s, pojemek v prvih 3 s (g), največji kot nosu v ograjo (stopinje), čas od obrata volana do odhoda od ograje (s; »-«,
//   če ostane ob njej), preklopi dotika na sekundo (odstopanje 27), sekunde dotika.
// Speljevanje (pregled #2171): avto stoji ob ravni ograji z nosom pod kotom vanjo (najbližji vogal 2 cm od nje), poln plin, brez volana.
//   Stolpci: pot vzdolž proge (m) in hitrost (km/h) po 4 in 10 s; »brez C4«: ista stran brez js/trki/drsenje.js (naslon kot prej).
//   Merilo: s C4 avto odpelje skoraj tako kot brez njega (pri majhni hitrosti je trenje ob ograji kot v jedru, js/trki/drsenje.js V_NIC).
//   node tools/trki/drsenje.js --del speljevanje
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const { loadCore } = require(path.join(ROOT, 'tests', 'lib', 'core.js'));
const SIM = require(path.join(ROOT, 'tests', 'lib', 'sim.js'));

const D = 180 / Math.PI, SNOVI = [[0, 'jeklo'], [1, 'beton'], [2, 'gume']];
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

function ovalPts(L, R) {
  const p = [], r = Math.PI / 180;
  for (let x = 0; x < L; x += 100) p.push([x, 0]);
  for (let a = -90; a < 90; a += 15) p.push([L + R * Math.cos(a * r), R + R * Math.sin(a * r)]);
  for (let x = L; x > 0; x -= 100) p.push([x, 2 * R]);
  for (let a = 90; a < 270; a += 15) p.push([R * Math.cos(a * r), R + R * Math.sin(a * r)]);
  return p;
}
function gearFor(c, v) { const M = c.m; for (let g = 1; g <= M.gears.length; g++) { c.gear = g; if (Math.abs(v) / M.rw * M.gears[g - 1] * M.final * 9.5493 < M.redline * 0.9) break; } }
function dirka(C, T, o) {
  const race = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 99, playerModel: C.MODELS.find(m => m.id === (o.avto || 'rally')), assist: 2, seed: 9, difficulty: 1, damage: o.dmg == null ? 1 : o.dmg, phys: o.phys || 'cs' });
  race.start(); return race;
}
function postavi(c, T, i, dd, v) {
  c.place(T.px[i] + T.nx[i] * dd, T.pz[i] + T.nz[i] * dd, T.hd[i]); c.locked = false; c.steer = 0; c.inSteer = c.inThr = c.inBrk = c.inHand = 0; c.digitalSteer = false;
  c.vx = Math.cos(c.h) * v; c.vz = Math.sin(c.h) * v; gearFor(c, v); T.query(c.x, c.z, -1, c.q);
}
function nastavi(C, o) { Math.random = SIM.seeded(20261223); C.setTest({ cv: o.cv == null ? 6 : o.cv }); }
function snovProge(T, sn) { T.ogl = new Int8Array(T.N).fill(sn); T.ogr = new Int8Array(T.N).fill(sn); }

// ovinek: o = { R, sn, kaj: 'avtopilot' | 'po ograji', cv, phys, avto, dt, kmh } -> časi in hitrosti
function ovinek(C, o) {
  nastavi(C, o);
  const DT = o.dt || 1 / 120, R = o.R;
  const T = new C.Track({ id: 'drs-ov-' + R, name: 'Ovinek, Preizkus', halfWidth: 6, points: ovalPts(1600, R), startX: 50, edgeBar: 4, walls: [[1300, 2200, -1, -1.5, 20]] });
  snovProge(T, o.sn);
  const race = dirka(C, T, o), c = race.player, v = (o.kmh || 200) / 3.6;
  const i0 = T.nearestIdx(1250, 0), i1 = T.nearestIdx(1560, 0), po = o.kaj !== 'avtopilot';
  postavi(c, T, i0, po ? -(T.bl[i1] - c.m.wid / 2 - 0.25) : 0, v);
  let tIn = null, tOut = null, tEnd = null, vMin = 1e9, vOut = 0, hitMax = 0, tch = 0, t = 0;
  for (let k = 0, n = Math.round(60 / DT); k < n; k++) {
    if (!po) C.aiControl(c, race, DT);
    else { c.inThr = 1; c.inBrk = 0; c.inSteer = C.clamp(-3 * (wrap(c.h - T.hd[c.q.i]) + 0.03), -1, 1); }
    c.wallX = NaN; race.step(DT); t += DT;
    const hit = c.hitWall; c.hitWall = 0; c.hitCar = 0; const sp = Math.hypot(c.vx, c.vz) * 3.6;
    if (hit > hitMax) hitMax = hit; if (!Number.isNaN(c.wallX)) tch++;
    if (tIn == null && c.x >= 1600 && c.z < R) tIn = t;
    if (tIn != null && tOut == null) vMin = Math.min(vMin, sp);
    if (tIn != null && tOut == null && c.z >= R && c.x <= 1600) { tOut = t; vOut = sp; }
    if (tOut != null && c.x <= 1300) { tEnd = t; break; }
  }
  return { ovinekS: tOut == null ? null : tOut - tIn, skupajS: tEnd, vMin, vOut, hit: hitMax, stik: tch * DT, sk: c.dmg * 100 };
}

// ravnina: o = { sn, kmh, plin, cv, phys, avto, dt, stran } -> hitrosti, pojemek, kot nosu, odhod
function ravnina(C, o) {
  nastavi(C, o);
  const DT = o.dt || 1 / 120, side = o.stran || 1;
  const T = new C.Track({ id: 'drs-ravnina', name: 'Ravnina, Preizkus', halfWidth: 6, points: ovalPts(1600, 220), startX: 50, edgeBar: 4, walls: [[100, 1400, 1, -1.5, 20], [100, 1400, -1, -1.5, 20]] });
  snovProge(T, o.sn);
  const race = dirka(C, T, o), c = race.player, v0 = (o.kmh || 150) / 3.6, i = Math.round(300 / T.ds);
  postavi(c, T, i, side * ((side > 0 ? T.br[i] : T.bl[i]) - c.m.wid / 2 - (o.odmik == null ? 0.05 : o.odmik)), v0);
  const vAt = [], n = Math.round(5 / DT); let prvi = null, kot = 0, tOdhod = null, brez = 0, prekl = 0, bil = false, stik = 0, vMin = 1e9, nazaj = false;
  for (let k = 0; k < n; k++) {
    const t = k * DT, he = side * wrap(c.h - T.hd[c.q.i]);
    c.inThr = o.plin || 0; c.inBrk = 0; c.inSteer = side * Math.max(-1, Math.min(1, 20 * ((t < 3 ? (o.kot == null ? 2 : o.kot) : -4) / D - he)));   // (nos 3 s rahlo v ograjo, nato 2 s stran)
    c.wallX = NaN; race.step(DT); c.hitWall = 0; c.hitCar = 0;
    const je = !Number.isNaN(c.wallX), sp = Math.hypot(c.vx, c.vz), vzd = c.vx * Math.cos(T.hd[c.q.i]) + c.vz * Math.sin(T.hd[c.q.i]);
    if (je && !prvi) prvi = [c.x, c.z, c.h, c.vx, c.vz, c.w];
    if (je !== bil && t < 3) prekl++; bil = je; if (je && t < 3) stik++;
    if (t < 3) { kot = Math.max(kot, he * D); vMin = Math.min(vMin, sp); if (vzd < -0.05) nazaj = true; }
    else if (tOdhod == null) { brez = je ? 0 : brez + DT; if (brez >= 0.25) tOdhod = t - 3 - 0.25 + DT; }
    for (const s of [1, 2, 3]) if (Math.abs(t + DT - s) < DT / 2) vAt.push(sp * 3.6);
  }
  return { v0: v0 * 3.6, v1: vAt[0], v2: vAt[1], v3: vAt[2], g: (v0 - vAt[2] / 3.6) / 3 / 9.81, kot, odhod: tOdhod, prekl: prekl / 3, stik: stik * DT, vMin: vMin * 3.6, nazaj, t: c.ogrT || 0, imaStanje: c.ogrT !== undefined, prvi, stanje: [c.x, c.z, c.h, c.vx, c.vz, c.w, c.dmg], avto: c };
}

// speljevanje: o = { sn, kot (stopinje nosu v ograjo), kmh (0), vzvratno, cv, phys, avto, dt, stran, s (10) } -> pot in hitrost po 2, 4, 6 in 10 s
function speljevanje(C, o) {
  nastavi(C, o);
  const DT = o.dt || 1 / 120, side = o.stran || 1, zz = o.vzvratno ? -1 : 1, a = o.kot / D;
  const T = new C.Track({ id: 'drs-ravnina', name: 'Ravnina, Preizkus', halfWidth: 6, points: ovalPts(1600, 220), startX: 50, edgeBar: 4, walls: [[100, 1400, 1, -1.5, 20], [100, 1400, -1, -1.5, 20]] });
  snovProge(T, o.sn);
  const race = dirka(C, T, o), c = race.player, i = Math.round(300 / T.ds), v0 = (o.kmh || 0) / 3.6;
  let ext = 0; for (const p of c.corners) ext = Math.max(ext, zz * p[0] * Math.sin(a) + Math.abs(p[1]) * Math.cos(a));   // (vogal, ki pri tem kotu seže najdlje proti ograji)
  const dd = side * ((side > 0 ? T.br[i] : T.bl[i]) - ext - 0.02);
  c.place(T.px[i] + T.nx[i] * dd, T.pz[i] + T.nz[i] * dd, T.hd[i] + zz * side * a); c.locked = false; c.steer = 0; c.inSteer = c.inThr = c.inBrk = c.inHand = 0; c.digitalSteer = false;
  c.vx = Math.cos(c.h) * v0; c.vz = Math.sin(c.h) * v0; c.gear = 1; T.query(c.x, c.z, -1, c.q);
  const s0 = c.q.s, out = { pot: {}, kmh: {}, kot: {} }, n = Math.round((o.s || 10) / DT); let stik = 0, nan = false;
  for (let k = 0; k < n; k++) {
    c.inThr = o.vzvratno ? 0 : 1; c.inBrk = o.vzvratno ? 1 : 0; c.inSteer = 0; c.wallX = NaN; race.step(DT); c.hitWall = 0; c.hitCar = 0;
    if (!Number.isNaN(c.wallX)) stik++; if (!Number.isFinite(c.x + c.z + c.h + c.vx + c.vz + c.w)) nan = true;
    for (const s of [2, 4, 6, 10]) if (Math.abs((k + 1) * DT - s) < DT / 2) { out.pot[s] = zz * (c.q.s - s0); out.kmh[s] = Math.hypot(c.vx, c.vz) * 3.6; out.kot[s] = side * wrap(c.h - T.hd[c.q.i]) * D; }
  }
  out.stik = stik * DT; out.nan = nan; return out;
}

// daljni tekmec (Race._lodPlan: v velikem polju se oddaljen tekmec računa vsak k-ti korak): avto daleč za poljem drsi ob ograji;
// -> za vsak njegov korak ob ograji [prirast stanja c.ogrT (s), čas, ki ga je korak pokril (s)]: enaka morata biti
function daljni(C, o) {
  o = o || {}; nastavi(C, o);
  const DT = 1 / 120;
  const T = new C.Track({ id: 'drs-ravnina', name: 'Ravnina, Preizkus', halfWidth: 6, points: ovalPts(1600, 220), startX: 400, edgeBar: 4, walls: [[0, 1500, 1, -1.5, 20], [0, 1500, -1, -1.5, 20]] });
  snovProge(T, o.sn == null ? 1 : o.sn);
  const race = new C.Race(T, { numAI: o.avtov || 34, playerGrid: 1, laps: 99, playerModel: C.MODELS.find(m => m.id === 'rally'), assist: 2, seed: 9, difficulty: 1, damage: 1, phys: o.phys || 'cs' });
  race.start();
  const P = race.player, c = race.cars.reduce((a, b) => (b.dist < a.dist ? b : a)), ci = race.cars.indexOf(c), i = c.q.i - Math.round(120 / T.ds), v = 80 / 3.6;
  c.place(T.px[i] + T.nx[i] * (T.br[i] - c.m.wid / 2 - 0.05), T.pz[i] + T.nz[i] * (T.br[i] - c.m.wid / 2 - 0.05), T.hd[i] + 2 / D); c.locked = false; c.vx = Math.cos(c.h) * v; c.vz = Math.sin(c.h) * v; c.gear = 3;
  const kor = []; let prej = 0, redki = 0;
  for (let k = 0; k < 60; k++) {
    C.aiControl(P, race, DT); race.step(DT);
    const L = race._lod, t = c.ogrT || 0; if (!L || !L.on) break;
    if (L.st[ci]) { if (L.dt[ci] > DT * 1.5) redki++; if (t > prej) kor.push([t - prej, L.dt[ci]]); prej = t; }
  }
  return { koraki: kor, redki, avtov: race.cars.length };
}

module.exports = { ovinek, ravnina, speljevanje, daljni, ovalPts, SNOVI };

if (require.main === module) {
  const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  const o = { cv: +opt('--cv', 6), phys: opt('--phys', 'cs'), avto: opt('--avto', 'rally'), dt: 1 / +opt('--dt', 120) }, del = opt('--del', ''), Rs = opt('--R', '30,60').split(',').map(Number);
  const C = loadCore(), f = (x, d = 1) => x == null ? '-' : x.toFixed(d), out = {};
  if (del !== 'ravnina' && del !== 'speljevanje') {
    out.ovinek = [];
    for (const R of Rs) { const a = ovinek(C, Object.assign({ R, sn: 1, kaj: 'avtopilot' }, o)); out.ovinek.push({ R, kaj: 'avtopilot', snov: '', 'ovinek s': f(a.ovinekS, 2), 'skupaj s': f(a.skupajS, 2), 'razl %': '', vMin: f(a.vMin, 0), vOut: f(a.vOut, 0), hit: f(a.hit), 'stik s': f(a.stik, 2), 'sk %': f(a.sk, 0) });
      for (const [sn, ime] of SNOVI) { const r = ovinek(C, Object.assign({ R, sn, kaj: 'po ograji' }, o)); out.ovinek.push({ R, kaj: 'po ograji', snov: ime, 'ovinek s': f(r.ovinekS, 2), 'skupaj s': f(r.skupajS, 2), 'razl %': r.skupajS == null ? '-' : f((r.skupajS / a.skupajS - 1) * 100), vMin: f(r.vMin, 0), vOut: f(r.vOut, 0), hit: f(r.hit), 'stik s': f(r.stik, 2), 'sk %': f(r.sk, 0) }); } }
  }
  if (del !== 'ovinek' && del !== 'speljevanje') {
    out.ravnina = [];
    for (const kmh of [60, 150]) for (const [sn, ime] of SNOVI) { const r = ravnina(C, Object.assign({ sn, kmh }, o)); out.ravnina.push({ snov: ime, v0: f(r.v0, 0), v1: f(r.v1), v2: f(r.v2), v3: f(r.v3), 'pojemek g': f(r.g, 2), 'kot': f(r.kot), 'odhod s': f(r.odhod, 2), 'prekl /s': f(r.prekl), 'stik s': f(r.stik, 2) }); }
  }
  if (!del || del === 'speljevanje') {
    // ista stran brez js/trki/drsenje.js (naslon kot pred C4), za primerjavo
    const fs = require('fs'), { pageScripts } = require(path.join(ROOT, 'tests', 'lib', 'core.js')), srcs = pageScripts(path.join(ROOT, 'index.html')), k = srcs.findIndex(x => /(^|\/)core\.js$/.test(x));
    const B = new Function('module', 'exports', 'require', srcs.slice(0, k + 1).filter(x => !/(^|\/)trki\/drsenje\.js$/.test(x)).map(x => fs.readFileSync(path.join(ROOT, x), 'utf8')).join('\n;\n') + '\n;return Core;')({ exports: {} }, {}, require);
    out.speljevanje = [];
    for (const kot of [10, 20, 30]) for (const [sn, ime] of [[1, 'brez C4']].concat(SNOVI)) { const r = speljevanje(ime === 'brez C4' ? B : C, Object.assign({ sn, kot }, o)); out.speljevanje.push({ 'kot °': kot, snov: ime, 'pot 4 s': f(r.pot[4]), 'km/h 4 s': f(r.kmh[4]), 'pot 10 s': f(r.pot[10]), 'km/h 10 s': f(r.kmh[10]), 'stik s': f(r.stik, 2) }); }
  }
  if (args.includes('--json')) console.log(JSON.stringify(out));
  else { console.log('način trkov ' + o.cv + ', fizika ' + o.phys + ', avto ' + o.avto + ', korak 1/' + Math.round(1 / o.dt)); for (const k in out) { console.log(k); console.table(out[k]); } }
}
