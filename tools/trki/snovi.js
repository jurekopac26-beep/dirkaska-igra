// Trki C2 (#1627): odziv ograje po snovi, izmerjen. Samo meritev, igre ne spreminja; fizike tu ni, vsak korak je jedrov
// (Car.step, Core.wallCollide, kot tools/trki/zid.js, način »sam«).
//   node tools/trki/snovi.js                    tabela: jeklo, beton, gume pri 15, 45 in 90 stopinjah, 60 in 100 km/h, način trkov Realistična
//   node tools/trki/snovi.js --cv 1             drug način trkov (1 Simulacija ... 6 Realistična): tam so vse snovi enake
//   node tools/trki/snovi.js --kmh 80 --avto titan
//   node tools/trki/snovi.js --json             isti rezultati kot JSON
//   GAME_ROOT=<mapa> node tools/trki/snovi.js   druga različica igre (prej / potem; tests/lib/core.js)
// Cesta: raven preizkusni oval (dve ravnini 1,6 km), ograja 1,5 m znotraj roba asfalta (vsa kolesa na asfaltu). Snov ograje je vpisana
// v Track.ogl / ogr (podatek iz js/data/ograje.js, tu ročno za celo progo). Avto: igralčev, postavljen s potjo pod kotom na ograjo,
// sprednji vogal 0,3 m pred njo, brez vnosov. Stolpci: v0 hitrost ob udarcu, v1 sekundo po njem, vL ko zapusti ograjo (0,25 s brez
// dotika; »-« če ostane ob njej), ost delež hitrosti, ki ostane (vL / v0), izh izhodni kot (stopinje, + stran od ograje), zas zasuk nosu do odhoda (stopinje,
// + stran od ograje), w največja hitrost vrtenja (stopinje/s), stik čas ob ograji (s), hit najmočnejši udarec (m/s), sk škoda (%).
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const { loadCore } = require(path.join(ROOT, 'tests', 'lib', 'core.js'));
const SIM = require(path.join(ROOT, 'tests', 'lib', 'sim.js'));

const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const CV = +opt('--cv', 6), AVTO = opt('--avto', 'rally'), KMH = opt('--kmh') ? [+opt('--kmh')] : [60, 100], AS_JSON = args.includes('--json');
const DT = 1 / 120, D = 180 / Math.PI, SECS = 6, KOTI = [15, 45, 90], SNOVI = [[1, 'beton'], [0, 'jeklo'], [2, 'gume'], [3, 'bale'], [4, 'les']];
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

function ovalPts(L, R) {
  const p = [], r = Math.PI / 180;
  for (let x = 0; x < L; x += 100) p.push([x, 0]);
  for (let a = -90; a < 90; a += 15) p.push([L + R * Math.cos(a * r), R + R * Math.sin(a * r)]);
  for (let x = L; x > 0; x -= 100) p.push([x, 2 * R]);
  for (let a = 90; a < 270; a += 15) p.push([R * Math.cos(a * r), R + R * Math.sin(a * r)]);
  return p;
}

// en trk: snov sn, kot th (stopinje), hitrost kmh, stran (1 desna, -1 leva), dod: dodatna polja proge (tests/snovi.test.js: odprta proga) -> meritve
function trk(C, sn, th, kmh, side, avto, dod) {
  const T = new C.Track(Object.assign({ id: 'snovi-oval', name: 'Ravnina, Preizkus', halfWidth: 6, points: ovalPts(1600, 220), startX: 50, edgeBar: 4, walls: [[100, 1400, 1, -1.5, 20], [100, 1400, -1, -1.5, 20]] }, dod));
  T.ogl = new Int8Array(T.N).fill(sn); T.ogr = new Int8Array(T.N).fill(sn);
  const race = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 99, playerModel: C.MODELS.find(m => m.id === avto), assist: 2, seed: 9, difficulty: 1, damage: 2, phys: 'cs' });
  race.start();
  const c = race.player, v = kmh / 3.6, a = th / D, i = Math.round(600 / T.ds);
  const B = side > 0 ? T.br[i] : T.bl[i], reach = c.m.len / 2 * Math.sin(a) + c.m.wid / 2 * Math.cos(a), d0 = side * (B - 0.3 - reach), h = T.hd[i] + side * a;
  c.place(T.px[i] + T.nx[i] * d0, T.pz[i] + T.nz[i] * d0, h); c.locked = false; c.steer = 0; c.inSteer = c.inThr = c.inBrk = c.inHand = 0; c.digitalSteer = true;
  c.vx = Math.cos(h) * v; c.vz = Math.sin(h) * v;
  const M = c.m; for (let g = 1; g <= M.gears.length; g++) { c.gear = g; if (v / M.rw * M.gears[g - 1] * M.final * 9.5493 < M.redline * 0.9) break; }
  T.query(c.x, c.z, -1, c.q);
  const tx = T.tx[i], tz = T.tz[i], mx = side * T.nx[i], mz = side * T.nz[i];   // (vzdolž ograje in vanjo)
  let k0 = -1, last = -1, v0 = 0, v1 = null, vL = null, izh = null, zas = null, w = 0, hit = 0, h0 = c.h, E0 = 0, Emax = 0;
  const n = Math.round(SECS / DT), en = () => 0.5 * c.m.mass * (c.vx * c.vx + c.vz * c.vz) + 0.5 * c.I * c.w * c.w;
  for (let k = 0; k < n; k++) {
    c.inThr = c.inBrk = c.inHand = c.inSteer = 0; c.wallX = NaN;
    const pv = Math.hypot(c.vx, c.vz), ph = c.h, pe = en();
    c.steer += C.clamp(0 - c.steer, -10 * DT, 10 * DT);
    c.step(DT, T); const e1 = en(); C.wallCollide(c, T, true); T.query(c.x, c.z, c.q.i, c.q);
    const t = !Number.isNaN(c.wallX);
    if (t) Emax = Math.max(Emax, en() - e1);   // (energija, ki jo je dala ograja v koraku: nikoli nad 0)
    if (t && k0 < 0) { k0 = k; v0 = pv; h0 = ph; E0 = pe; }
    if (t) last = k;
    if (k0 >= 0) { hit = Math.max(hit, c.hitWall); if (k <= k0 + 240) w = Math.max(w, Math.abs(c.w)); }
    c.hitWall = 0; c.hitCar = 0; c.fxWall = 0;
    if (k0 >= 0 && k === k0 + 120) v1 = Math.hypot(c.vx, c.vz);
    if (k0 >= 0 && vL == null && k - last >= 30) { vL = Math.hypot(c.vx, c.vz); izh = Math.atan2(-(c.vx * mx + c.vz * mz), c.vx * tx + c.vz * tz) * D; zas = -side * wrap(c.h - h0) * D; if (v1 != null) break; }
  }
  const stik = k0 < 0 ? 0 : (last - k0 + 1) * DT;
  return { snov: sn, kot: th, kmh, stran: side, miss: k0 < 0, v0: v0 * 3.6, vL: vL == null ? null : vL * 3.6, v1: v1 == null ? null : v1 * 3.6, ost: vL == null ? null : vL / v0, izh, zas: zas == null ? -side * wrap(c.h - h0) * D : zas,
    w: w * D, stik, hit, sk: c.dmg * 100, vK: Math.hypot(c.vx, c.vz) * 3.6, eDod: Emax,
    stanje: [c.x, c.z, c.h, c.vx, c.vz, c.w, c.dmg] };
}

function meri(C, o) {
  const out = [];
  for (const kmh of (o && o.kmh) || KMH) for (const th of KOTI) for (const [sn, ime] of SNOVI) { const r = trk(C, sn, th, kmh, 1, (o && o.avto) || AVTO); r.ime = ime; out.push(r); }
  return out;
}
module.exports = { trk, meri, KOTI, SNOVI };

if (require.main === module) {
  const C = loadCore();
  Math.random = SIM.seeded(20261223);
  C.setTest({ cv: CV });
  const R = meri(C);
  if (AS_JSON) { console.log(JSON.stringify(R.map(r => { const o = Object.assign({}, r); delete o.stanje; return o; }), null, 1)); process.exit(0); }
  const f = (v, d = 1, w = 7) => (v == null ? '-' : v.toFixed(d)).padStart(w);
  console.log(`Ograja po snovi: ${AVTO}, način trkov ${CV}${process.env.GAME_ROOT ? ', koda ' + process.env.GAME_ROOT : ''}`);
  console.log('kmh kot snov       v0     v1     vL   ost%    izh    zas      w   stik    hit     sk');
  for (const r of R) console.log(`${String(r.kmh).padStart(3)} ${String(r.kot).padStart(3)} ${r.ime.padEnd(6)}${f(r.v0)}${f(r.v1)}${f(r.vL)}${f(r.ost == null ? null : r.ost * 100, 0)}${f(r.izh)}${f(r.zas)}${f(r.w, 0)}${f(r.stik, 2)}${f(r.hit)}${f(r.sk)}${r.miss ? '  ni dotika' : ''}`);
}
