#!/usr/bin/env node
// Fizika Test V1: the flying start (Race opts.flying, _flyColumn) with the new model on a dry road, the player's car on the autopilot.
// usage: node tools/nova/v1-leteci.js --json f.json[.gz] [--vozila a,b] [--proge a,b] [--semena 0-2] [--variante -,dirka]
//
// Each run: 12 rivals, the player's car at the back of the column, 3 s below the line (the game's FLY_T), the game's autopilot at the
// wheel to the line and for 30 s after it (no one drove by hand). Measured: where and how fast the column puts the car, its speed
// over its own profile (nv1Prof: what its tyres and brakes carry) in the column and in the 10 s after the line, the car ahead at the
// line, and the knocks, walls, rescues and spins of the player's car and of the rivals.
// the variants (in this process' copy of the game's code only; the files stay as they are):
//   -       the game as it is
//   dirka   the player's car on the race's profile until the column is over the line (the game before the user's approval of
//           15. 12.: needs the text of EDIT in the code exactly once)
//   lasten  the player's car on its own profile in the column too (on code that still holds it back: the same edit the other way)
// Only c.m.id is written, never a driver's name.
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), cp = require('child_process'), Mod = require('module');
const LIB = path.join(path.resolve(__dirname, '..', '..'), 'tests', 'lib', 'core.js'), L = require(LIB), REQ = Mod.createRequire(LIB);
const DT = 1 / 120, FLY_T = 3, PO = 30;
const seeded = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const r = (x, d = 2) => x == null || !Number.isFinite(x) ? null : +x.toFixed(d);
const argv = process.argv.slice(2), arg = (n, d) => { const i = argv.indexOf(n); return i < 0 ? d : argv[i + 1]; };
const IDS = arg('--vozila', 'pico,kaze,vortex,formula,tiger,titan').split(','), PROGE = arg('--proge', 'jezero,toskana,spa,bathurst').split(',');
const VARS = arg('--variante', '-').split(','), OUT = arg('--json', '');
const SEM = (() => { const s = arg('--semena', '0-2'), m = /^(\d+)-(\d+)$/.exec(s); if (!m) return s.split(',').map(Number); const a = []; for (let i = +m[1]; i <= +m[2]; i++) a.push(i); return a; })();
const HOLD = 'if (c.isPlayer && fly) this._nv1H = v; else {', FREE = 'if (c.isPlayer && false) this._nv1H = v; else {';
const SRC = L.coreSource(), HELD = SRC.split(HOLD).length - 1;
function coreOf(v) {
  let src = SRC;
  if (v === 'lasten') { if (HELD !== 1) throw new Error('varianta lasten: koda igralca v koloni ne zadrzuje vec (- je ze lasten profil)'); src = src.replace(HOLD, () => FREE); }
  else if (v === 'dirka') { if (HELD !== 1) throw new Error('varianta dirka: v kodi ni vec zadrzanja profila do crte; meritev je mogoca samo na commitu f3bee1f'); }
  else if (v !== '-') throw new Error('neznana varianta ' + v);
  const fm = { exports: {} }; return new Function('module', 'exports', 'require', src + '\n;return Core;')(fm, fm.exports, REQ);
}
function run(id, tid, v, s) {
  const C = coreOf(v); if (C.setTest) C.setTest(null);
  Math.random = seeded(64 + 7919 * s);
  const T = new C.Track(C.TRACKS.find(d => d.id === tid)), M = C.MODELS.find(m => m.id === id);
  const race = new C.Race(T, { numAI: 12, playerGrid: 13, laps: 2, playerModel: M, assist: 2, seed: 9 + s, difficulty: 1, damage: 2, phys: 'nova', flying: FLY_T });
  race.start();
  const P = race.player, own = race._nv1H || P.vprof || null, inCol = !!race._nv1H ? 'dirke' : P.vprof ? 'lasten' : 'dirke (brez lastnega)';
  const at = (a, c) => a && c.q && c.q.i >= 0 ? a[c.q.i] : NaN, sp = (c) => Math.hypot(c.vx, c.vz);
  const row = { vozilo: id, proga: tid, varianta: v, seme: s, profilVKoloni: inCol, lastnihProfilov: race._nv1V ? race._nv1V.size : 0, avtov: race.cars.length,
    start: { podCrtoM: r(-P.dist, 1), kmh: r(sp(P) * 3.6, 1) } };
  const st = () => ({ dotikiIgralec: 0, dotikiTekmeci: 0, zidIgralec: 0, zidTekmeci: 0, resitve: 0, zavrtelIgralec: 0, zavrtelTekmeci: 0, nadLastnimKmh: -1e9 });
  const kol = st(), po = st(), po10 = { nadLastnimKmh: -1e9 }, ph = new Map(), pw = new Map(), pz = new Map();
  let line = null, nan = false, k = 0; const r0 = race.rescue; let A = kol; race.rescue = function (c) { if (c === P) A.resitve++; return r0.call(this, c); };
  for (k = 1; k <= (FLY_T + 6 + PO) / DT; k++) {
    Math.random = seeded(1000 + 104729 * s + k);
    if (P.stuckT > 3 || P.wrongT > 3) race.rescue(P);
    C.aiControl(P, race, DT); race.step(DT);
    if (!line && !race.flyOn) {
      let a = null; for (const c of race.cars) if (c !== P && c.dist > P.dist && (!a || c.dist < a.dist)) a = c;
      line = { t: r(k * DT, 3), kmh: r(sp(P) * 3.6, 1), odCrteM: r(P.dist, 1), lastenProfilKmh: r(at(own, P) * 3.6, 1), profilDirkeKmh: r(at(race.vprof, P) * 3.6, 1),
        spredaj: a ? { model: a.m.id, razdaljaM: r(a.dist - P.dist, 1), kmh: r(sp(a) * 3.6, 1), priblizevanjeKmh: r((sp(P) - sp(a)) * 3.6, 1) } : null };
      A = po;
    }
    const tPo = line ? k * DT - line.t : -1; if (line && tPo > PO) break;
    const over = (sp(P) - at(own, P)) * 3.6; if (over > A.nadLastnimKmh) A.nadLastnimKmh = over; if (line && tPo <= 10 && over > po10.nadLastnimKmh) po10.nadLastnimKmh = over;
    for (const c of race.cars) {
      if (!Number.isFinite(c.x + c.z + c.vx + c.vz + c.w)) nan = true;
      const h = (c.hitCar || 0) > 3, w = (c.hitWall || 0) > 0, z = Math.abs(c.beta || 0) > 0.7 && sp(c) > 8, me = c === P;
      if (h && !ph.get(c)) A[me ? 'dotikiIgralec' : 'dotikiTekmeci']++;
      if (w && !pw.get(c)) A[me ? 'zidIgralec' : 'zidTekmeci']++;
      if (z && !pz.get(c)) A[me ? 'zavrtelIgralec' : 'zavrtelTekmeci']++;
      ph.set(c, h); pw.set(c, w); pz.set(c, z);
    }
  }
  if (C.setTest) C.setTest(null);
  for (const o of [kol, po, po10]) o.nadLastnimKmh = own ? r(o.nadLastnimKmh, 1) : null;
  return Object.assign(row, { crta: line, kolona: kol, poCrti: Object.assign(po, { sekund: PO, nadLastnim10sKmh: po10.nadLastnimKmh, potM: line ? r(P.dist - line.odCrteM, 1) : null, skodaIgralec: r(P.dmg || 0, 2), odstopIgralec: !!(P.wreck && P.wreck.dnf) }), nan });
}
function main() {
  if (!OUT) { process.stderr.write('potreben je --json\n'); process.exit(2); }
  let commit = '?'; try { commit = cp.execSync('git rev-parse --short HEAD', { cwd: L.ROOT }).toString().trim() + (cp.execSync('git status --porcelain js', { cwd: L.ROOT }).toString().trim() ? '+spremembe' : ''); } catch (e) { /* no git */ }
  const rows = [], t0 = Date.now();
  for (const v of VARS) for (const tid of PROGE) for (const id of IDS) for (const s of SEM) rows.push(run(id, tid, v, s));
  const sum = (v, f) => rows.filter(x => x.varianta === v).reduce((a, x) => a + f(x), 0), max = (v, f) => Math.max(...rows.filter(x => x.varianta === v).map(f));
  const povzetek = VARS.map(v => ({ varianta: v, voženj: sum(v, () => 1), brezCrte: sum(v, x => x.crta ? 0 : 1),
    kolona: { dotikiIgralec: sum(v, x => x.kolona.dotikiIgralec), dotikiTekmeci: sum(v, x => x.kolona.dotikiTekmeci), zidIgralec: sum(v, x => x.kolona.zidIgralec), zidTekmeci: sum(v, x => x.kolona.zidTekmeci), resitve: sum(v, x => x.kolona.resitve), najNadLastnimKmh: max(v, x => x.kolona.nadLastnimKmh) },
    crta: { povpKmh: r(sum(v, x => x.crta ? x.crta.kmh : 0) / Math.max(1, sum(v, x => x.crta ? 1 : 0)), 1), najPriblizevanjeKmh: max(v, x => x.crta && x.crta.spredaj ? x.crta.spredaj.priblizevanjeKmh : -1e9) },
    poCrti: { dotikiIgralec: sum(v, x => x.poCrti.dotikiIgralec), dotikiTekmeci: sum(v, x => x.poCrti.dotikiTekmeci), zidIgralec: sum(v, x => x.poCrti.zidIgralec), zidTekmeci: sum(v, x => x.poCrti.zidTekmeci), resitve: sum(v, x => x.poCrti.resitve),
      zavrtelIgralec: sum(v, x => x.poCrti.zavrtelIgralec), odstopIgralec: sum(v, x => x.poCrti.odstopIgralec ? 1 : 0), najNadLastnim10sKmh: max(v, x => x.poCrti.nadLastnim10sKmh), potMPovp: r(sum(v, x => x.poCrti.potM || 0) / Math.max(1, sum(v, () => 1)), 1) },
    nan: sum(v, x => x.nan ? 1 : 0) }));
  const out = { glava: { commit, datum: new Date().toISOString(), node: process.version, vozila: IDS, proge: PROGE, semena: SEM, variante: VARS,
    pogoji: 'nova fizika, suho, poleti; 12 tekmecev, leteci start ' + FLY_T + ' s, igralec zadnji v koloni; avtopilot igre do crte in ' + PO + ' s po njej; stopnja pomoci visoka, tezavnost srednja, skoda polna; korak 1/120 s' },
    povzetek, vrstice: rows };
  const txt = JSON.stringify(out, null, 1); fs.writeFileSync(OUT, OUT.endsWith('.gz') ? zlib.gzipSync(txt) : txt);
  process.stderr.write(`${rows.length} vozenj, ${((Date.now() - t0) / 1000).toFixed(0)} s\n`);
  for (const p of povzetek) process.stdout.write(JSON.stringify(p) + '\n');
}
main();
