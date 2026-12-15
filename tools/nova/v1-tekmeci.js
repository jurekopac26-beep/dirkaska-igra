#!/usr/bin/env node
'use strict';
// Fizika Test V1: the rivals on the new model. What the races of tools/nova/v1-meritve.js do to the cars (each car's damage step by
// step and where it came from), every knock between the cars in those races, the two race checks of tests/nova.test.js (the knocks
// on Spa and Bathurst, the autopilot's lap on Bathurst) on more seeds and on variants of the game's code, and the rivals' speed
// profile (Race._prof, nv1Prof) against each model's measured limit. The races are the measurement tool's own (aiRace); its hooks
// pred and po only look (they draw no random numbers and reset nothing), so a race here is the same race as in its part ai.
//
//   node tools/nova/v1-tekmeci.js <deli> [--json f[.gz]] [--csv pot] [--vozila a,b] [--proge a,b] [--razlicice a,b|vse]
//        [--krogiIz f] [--varianta v] [--paketProge a,b] [--fizike nova,cs] [--semena 0-6] [--variante -,igr] [--modeli a,b]
//        [--vzporedno N]
//
// deli (joined by commas):
//   skoda     the races (5 laps, 7 rivals, the player on the game's autopilot): each car's damage after every step, put down to
//             the nearest car with a knock in the same step (the player or a rival), else the wall, else other
//   dotiki    the same races: every knock of a rival (its hitCar past 3, once per contact) with the other car, the gap, the side,
//             the speeds and the brakes
//   preizkus  the race check of tests/nova.test.js (pack: 12 rivals, 150 s; the knocks, the slides, the kerbs) on --paketProge,
//             for --fizike, the code's --variante and the --semena (seed 0 is the test's own)
//   krog      the autopilot's two laps alone on Bathurst (lap of tests/nova.test.js), its touches of the wall and its time off
//             the road on the measured lap
//   profil    the rivals' speed profile on every model the AI drives: the corners (the profile's lateral at 60, 100 and 160 km/h
//             against the model's limit) and the brakes (the profile's against the model's mean stop from 100 km/h); the new
//             profile on the new model, the old ones (the field's and the general) on the old model and on the new
//
// zastavice:
//   --json f      the whole output (f.gz: gzipped); --csv p: p-<del>.csv (a row per race, run or model) and p-<del>-povzetek.csv
//   --vozila      the player's vehicles of the races (the six of v1-meritve); --proge the races' tracks (jezero,toskana)
//   --razlicice   the races' variants, those of v1-meritve's ai and aiVec (osnova, lahka, tezka, spredaj, tipke, cistIgralec,
//                 cistIgralecSpredaj, profilVseh; vse = all eight); osnova when not given
//   --krogiIz     v1-meritve's laps (part krogi; .json or .json.gz): the player's clean profile for the last three variants
//   --varianta    the game's code changed for the whole run (races, checks, lap, profile): edits below, joined by +
//   --variante    the checks' and the lap's further variants (- = as it is; cs runs only -, the edits touch the new model only)
//   --semena      the checks' seeds (0, 0-6, 1,3,5); --paketProge spa,bathurst; --fizike nova,cs; --modeli the profile's models
//   --vzporedno N N processes at a time (the races per vehicle, the checks per track, physics and variant, the lap per physics
//                 and variant, the profile in N parts); needs --json
//
// the edits (in this process' copy of the game's code only; the files stay as they are):
//   brez     the rivals on the race's profile (Race._prof without the rivals' own profiles: the branch before the user's approval)
//   igr      the player's car on its own profile in a flying start's column too (the game gives it its own only once over the line)
//   brezIgr  the player's car on the race's profile (the branch before the player's own profile, 15. 12.)
//   lat=x    NV1.aiLat = x (0.9); brk=x: NV1.aiBrk = x (0.74); side=x: NVK.aiSide = x (0.35)
// GAME_ROOT=<a copy of the game> measures that copy (on main the edits that need the rivals' profile are refused).

const fs = require('fs'), path = require('path'), zlib = require('zlib'), cp = require('child_process'), Mod = require('module');
const HERE = path.resolve(__dirname, '..', '..');
const LIB = path.join(HERE, 'tests', 'lib', 'core.js'), L = require(LIB);
const REQ = Mod.createRequire(LIB), ROOT = L.ROOT, DT = 1 / 120, G = 9.81, T0 = Date.now(), CHILD = process.env.V1T_OTROK === '1';
const seeded = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
// (RAW: the summary printed at the end is built once more from the unrounded values, so that it rounds once: the JSON's povzetek
// keeps 2 to 4 decimals, and printing those again at fewer would round twice, as 132.62499... to 132.625 to 132.63)
let RAW = false;
const r = (x, d = 3) => x == null || !Number.isFinite(x) ? null : RAW ? x : +x.toFixed(d);
const fin = Number.isFinite;
const say = (s) => process.stderr.write(`[${((Date.now() - T0) / 1000).toFixed(0)} s] ${s}\n`);

// ---- the arguments (v1-meritve reads --stari and --del of this process' arguments when it loads: refused here)
const DELI = ['skoda', 'dotiki', 'preizkus', 'krog', 'profil'];
const FLAGS = ['--json', '--csv', '--vozila', '--proge', '--razlicice', '--krogiIz', '--varianta', '--paketProge', '--fizike', '--semena', '--variante', '--modeli', '--vzporedno'];
const argv = process.argv.slice(2);
function usage() { const t = fs.readFileSync(__filename, 'utf8').split('\n'), out = []; for (let i = 2; i < t.length && t[i].startsWith('//'); i++) out.push(t[i].replace(/^\/\/ ?/, '')); return out.join('\n') + '\n'; }
if (!argv.length || argv[0] === '-h' || argv[0] === '--help') { process.stdout.write(usage()); process.exit(argv.length ? 0 : 1); }
const PARTS = argv[0].split(',').filter(Boolean);
for (const p of PARTS) if (!DELI.includes(p)) throw new Error('neznan del: ' + p + ' (deli: ' + DELI.join(', ') + ')');
const A = {};
for (let i = 1; i < argv.length; i += 2) {
  const k = argv[i], v = argv[i + 1];
  if (k === '--stari' || k === '--del') throw new Error(k + ' ni zastavica tega orodja (tools/nova/v1-meritve.js jo prebere ob nalaganju in bi spremenila meritve)');
  if (!FLAGS.includes(k)) throw new Error('neznana zastavica: ' + k + ' (zastavice: ' + FLAGS.join(' ') + ')');
  if (v == null || v.startsWith('--')) throw new Error('zastavica brez vrednosti: ' + k);
  if (k in A) throw new Error('zastavica dvakrat: ' + k);
  A[k] = v;
}
const list = (k, d) => (k in A ? A[k] : d).split(',').map(s => s.trim()).filter(Boolean);
const SIX = ['pico', 'kaze', 'vortex', 'tiger', 'formula', 'titan'];
const RAZ_ALL = ['osnova', 'lahka', 'tezka', 'spredaj', 'tipke', 'cistIgralec', 'cistIgralecSpredaj', 'profilVseh'];
const RAZ_O = { osnova: {}, lahka: { tezavnost: 0 }, tezka: { tezavnost: 2 }, spredaj: { mesto: 1 }, tipke: { tipke: true } };
const VOZILA = list('--vozila', SIX.join(',')), PROGE = list('--proge', 'jezero,toskana');
const RAZ = A['--razlicice'] === 'vse' ? RAZ_ALL.slice() : list('--razlicice', 'osnova');
for (const x of RAZ) if (!RAZ_ALL.includes(x)) throw new Error('neznana razlicica: ' + x + ' (' + RAZ_ALL.join(', ') + ', vse)');
const PPROGE = list('--paketProge', 'spa,bathurst'), FIZ = list('--fizike', 'nova,cs');
for (const f of FIZ) if (f !== 'nova' && f !== 'cs') throw new Error('neznana fizika: ' + f + ' (nova, cs)');
function seedList(s) {
  const out = [];
  for (const p of s.split(',').map(x => x.trim()).filter(Boolean)) {
    const m = /^(\d+)(?:-(\d+))?$/.exec(p); if (!m) throw new Error('neveljavno seme: ' + p);
    const a = +m[1], b = m[2] != null ? +m[2] : a; if (b < a) throw new Error('neveljaven razpon semen: ' + p);
    for (let i = a; i <= b; i++) if (!out.includes(i)) out.push(i);
  }
  if (!out.length) throw new Error('ni semen'); return out;
}
const SEMENA = seedList(A['--semena'] || '0'), VARIANTE = list('--variante', '-');
const MODELI = '--modeli' in A ? list('--modeli', '') : null;
const NPAR = '--vzporedno' in A ? Number(A['--vzporedno']) : 1;
if (!Number.isInteger(NPAR) || NPAR < 1) throw new Error('--vzporedno: celo stevilo od 1 naprej');
if (NPAR > 1 && !A['--json']) throw new Error('--vzporedno potrebuje --json (vsak proces zapise svoj del)');
const VAR = A['--varianta'] || '';
const DO = Object.fromEntries(DELI.map(p => [p, PARTS.includes(p)])), DIRKE = DO.skoda || DO.dotiki;
const FV = (f) => f === 'cs' ? ['-'] : VARIANTE;

// ---- the game's code, as it is or edited (each edit's text must be in the code exactly once)
const EDITS = {
  brez: { a: '      if (dry || this._nv1V) {', b: () => '      if (false) {', prof: true },
  igr: { a: 'if (c.isPlayer && fly) this._nv1H = v; else {', b: () => 'if (c.isPlayer && false) this._nv1H = v; else {', prof: true },
  brezIgr: { a: '          if (c.net) continue;\n          const N = c.nv1, X = c.wx;', b: () => '          if (c.net || c.isPlayer) continue;\n          const N = c.nv1, X = c.wx;', prof: true },
  lat: { a: 'aiLat: 0.9, aiBrk: ', b: (x) => 'aiLat: ' + x + ', aiBrk: ', prof: true, x: true },
  brk: { a: 'aiBrk: 0.74', b: (x) => 'aiBrk: ' + x, prof: true, x: true },
  side: { a: 'aiKerb: 1.2, aiSide: 0.35,', b: (x) => 'aiKerb: 1.2, aiSide: ' + x + ',', x: true },
  izvoz: { a: '  return { EN, Endless,', b: () => '  globalThis.__nv = { nv1Prof, nv1Brk, nv1Class, NV1, NVK, ARC, CSP, CSK };\n  return { EN, Endless,', prof: true },
};
const specOf = (...xs) => xs.filter(x => x && x !== '-').join('+');
function edits(spec) {
  return spec ? spec.split('+').map(p => {
    const i = p.indexOf('='), n = i < 0 ? p : p.slice(0, i), x = i < 0 ? null : p.slice(i + 1), E = EDITS[n];
    if (!E) throw new Error('neznana sprememba kode: ' + p + ' (' + Object.keys(EDITS).join(', ') + ')');
    if (E.x ? !(x != null && /^\d+(\.\d+)?$/.test(x)) : x != null) throw new Error('sprememba ' + p + ': ' + (E.x ? 'potrebuje stevilo (npr. ' + n + '=0.8)' : 'je brez vrednosti'));
    return { n, x, E };
  }) : [];
}
let SRC0 = null; const PC = new Map();
function patched(spec) {
  spec = specOf(spec); if (PC.has(spec)) return PC.get(spec);
  if (SRC0 == null) SRC0 = L.coreSource();
  let src = SRC0;
  for (const { n, x, E } of edits(spec)) {
    if (E.prof && !src.includes('function nv1Prof(')) throw new Error('main nima profila tekmecev (Race._prof, nv1Prof): sprememba ' + n + ' tu ni mogoca');
    const k = src.split(E.a).length - 1;
    if (k !== 1) throw new Error('sprememba ' + n + ': niz ' + JSON.stringify(E.a) + ' je v kodi ' + k + '-krat (mora biti natanko enkrat)');
    const b = E.b(x); src = src.replace(E.a, () => b);
  }
  PC.set(spec, src); return src;
}
// a fresh copy of the game's core from the source (as tests/lib/core.js loadCore does)
function coreOf(src) { const fm = { exports: {} }; return new Function('module', 'exports', 'require', src + '\n;return Core;')(fm, fm.exports, REQ); }
let C0 = null; const core0 = () => C0 || (C0 = coreOf(patched(VAR)));

// the measurement tool on this run's code: its loader is swapped for the time it loads (it takes loadCore when it loads)
let TM = null;
function meritve(fresh) {
  const f = require.resolve('./v1-meritve.js');
  if (TM && !fresh) return TM;
  delete require.cache[f];
  const orig = L.loadCore; L.loadCore = () => coreOf(patched(VAR));
  try { TM = require(f); } finally { L.loadCore = orig; }
  return TM;
}
function readJson(f) { let b = fs.readFileSync(f); if (b[0] === 0x1f && b[1] === 0x8b) b = zlib.gunzipSync(b); return JSON.parse(b.toString('utf8')); }
// --krogiIz: the fastest clean profile of the laps' search (as v1-meritve's bestOf: aid high, the usual style, not on the buttons)
let FROM = null;
function bestOf(id, tid) {
  if (!A['--krogiIz']) return null;
  if (!FROM) { const j = readJson(A['--krogiIz']); FROM = (j.krogi || []).concat(j.tipke || []); }
  const e = FROM.find(x => x.vozilo === id && x.proga === tid && (x.pomoc == null ? 2 : x.pomoc) === 2 && (x.slog || 0) === 0 && x.voznik !== 'avtopilot na tipkah');
  return e && e.najboljsiCist ? { kL: e.najboljsiCist.profilBocno, kB: e.najboljsiCist.profilZavore } : null;
}

// ---- the races: one race of v1-meritve with the two looks
const src0 = () => ({ igralec: 0, AI: 0, zid: 0, drugo: 0 });
function dirka(id, tid, raz) {
  const base = { vozilo: id, proga: tid, razlicica: raz }, need = raz === 'cistIgralec' || raz === 'cistIgralecSpredaj' || raz === 'profilVseh', b = need ? bestOf(id, tid) : null;
  if (need && !b) return Object.assign(base, { ni: 'ni cistega profila (--krogiIz)' });
  const o = raz === 'cistIgralec' ? { cistIgralec: b } : raz === 'cistIgralecSpredaj' ? { cistIgralec: b, mesto: 1 } : raz === 'profilVseh' ? { kL: b.kL, kB: b.kB } : Object.assign({}, RAZ_O[raz]);
  const T = meritve(), t0 = Date.now();
  const st = new Map(), d0 = new Map(), on = new Map(), idx = new Map(), cars = [], ev = [], steps = [];
  const sk = { ai: src0(), aiL1: src0(), pl: { AI: 0, zid: 0, drugo: 0 }, plL1: { AI: 0, zid: 0, drugo: 0 }, knAI: { igralec: 0, AI: 0 }, knPl: 0, side: 0, plInto: 0, aiInto: 0 };
  const reg = (c) => { if (idx.has(c)) return; idx.set(c, cars.length); cars.push(c); st.set(c, { zac: c.dmg || 0, pripis: src0(), drobno: 0, neg: 0, med: 0, dPo: null, koraki: 0 }); };
  // where the contact point is on the car: the front or the rear third of its length (of the model's), else the side
  const kind = (c) => { const lx = (c.contactX - c.x) * Math.cos(c.h) + (c.contactZ - c.z) * Math.sin(c.h), len = c.m.len; return lx > 0.3 * len ? 'nos' : lx < -0.3 * len ? 'rep' : 'bok'; };
  // before the step (after the player's rescue): each car's damage; what changed since the last step's look is counted apart
  o.pred = (race) => { for (const c of race.cars) { reg(c); const a = st.get(c), d = c.dmg || 0; if (a.dPo != null) a.med += d - a.dPo; d0.set(c, d); } };
  o.po = (race, k) => {
    const t = k * DT, hit = race.cars.filter(c => (c.hitCar || 0) > 0), hit3 = race.cars.filter(c => (c.hitCar || 0) > 3);
    // the damage the step brought, put down to the nearest other car with a knock in this step, else to the wall
    for (const c of race.cars) {
      reg(c); const a = st.get(c), d = c.dmg || 0, dd = d - (d0.has(c) ? d0.get(c) : a.zac); a.dPo = d;
      if (!(dd > 1e-9)) { if (dd > 0) a.drobno += dd; else if (dd < 0) a.neg += dd; continue; }
      let src = 'drugo', p = null;
      if ((c.hitCar || 0) > 0) { let best = 1e9; for (const x of hit) { if (x === c) continue; const dist = Math.hypot(x.x - c.x, x.z - c.z); if (dist < best) { best = dist; p = x; } } src = p && p.isPlayer ? 'igralec' : 'AI'; }
      else if ((c.hitWall || 0) > 0) src = 'zid';
      a.pripis[src] += dd; a.koraki++;
      steps.push([r(t, 4), idx.get(c), src, p ? idx.get(p) : null, +dd.toFixed(6), c.lap]);
      if (c.isPlayer) { const s2 = src === 'igralec' ? 'AI' : src; sk.pl[s2] += dd; if (c.lap <= 1) sk.plL1[s2] += dd; if (src === 'AI' || src === 'igralec') sk.knPl++; continue; }
      sk.ai[src] += dd; if (c.lap <= 1) sk.aiL1[src] += dd;
      if (p) { sk.knAI[src]++;
        if (p.isPlayer) { const lat = p.q && c.q ? p.q.d - c.q.d : NaN, gap = p.dist - c.dist; if (Math.abs(lat) >= 1.4) sk.side++; else if (gap < 0) sk.plInto++; else sk.aiInto++; } }
    }
    // the knocks: a rival's hitCar past 3, once per contact (as the measurement tool counts them); the other car is the nearest
    // with a knock past 3 in this step
    for (const c of race.cars) {
      const h = (c.hitCar || 0) > 3;
      if (h && !on.get(c) && !c.isPlayer) {
        let p = null, best = 1e9; for (const x of hit3) { if (x === c) continue; const dist = Math.hypot(x.x - c.x, x.z - c.z); if (dist < best) { best = dist; p = x; } }
        const gap = p ? p.dist - c.dist : NaN, lat = p && p.q && c.q ? p.q.d - c.q.d : NaN, v = Math.hypot(c.vx, c.vz), vo = p ? Math.hypot(p.vx, p.vz) : NaN, cf = fin(c.contactX) && fin(c.contactZ);
        ev.push({ imp: +(c.hitCar).toFixed(1), dv: p ? Math.abs(v - vo) * 3.6 : NaN, t: +(k * DT).toFixed(2), lap: c.lap, me: c.m.id, ja: idx.get(c),
          o: p ? (p.isPlayer ? 'igralec' : p.m.id) : null, oi: p ? idx.get(p) : null, oIgralec: p ? !!p.isPlayer : null, razdalja: p ? r(best, 2) : null,
          gap: +gap.toFixed(1), lat: +lat.toFixed(1), v: +(v * 3.6).toFixed(0), vo: +(vo * 3.6).toFixed(0), brk: +(c.inBrk || 0).toFixed(2), obrk: p ? +(p.inBrk || 0).toFixed(2) : null,
          s: c.q ? Math.round(c.q.s) : null, tocka: cf ? kind(c) : null, parTocke: cf ? hit.filter(x => x !== c && x.contactX === c.contactX && x.contactZ === c.contactZ).map(x => idx.get(x)) : [] });
      }
      on.set(c, h);
    }
  };
  const R = T.aiRace(id, tid, o), sec = (Date.now() - t0) / 1000;
  if (!R || R.ni) return Object.assign(base, { ni: R ? R.ni : 'dirka ni vrnila izida', trajanjeS: r(sec, 1) });
  const riv = cars.filter(c => !c.isPlayer), P = cars.find(c => c.isPlayer);
  let bil = 0, dR = 0, mod = R.avti.length === cars.length;
  const poAvtu = cars.map((c, i) => {
    const a = st.get(c), d = c.dmg || 0, x = R.avti[i];
    bil = Math.max(bil, Math.abs(d - (a.zac + a.pripis.igralec + a.pripis.AI + a.pripis.zid + a.pripis.drugo + a.drobno + a.neg + a.med)));
    if (!x || x.model !== c.m.id || !!x.igralec !== !!c.isPlayer) mod = false; else dR = Math.max(dR, Math.abs(d - (x.skoda || 0)));
    return { i, model: c.m.id, igralec: !!c.isPlayer, zacetek: r(a.zac, 6), konec: r(d, 6), pripis: rnd(a.pripis, 6), drobno: r(a.drobno, 9), negativno: r(a.neg, 6), medKoraki: r(a.med, 6), koraki: a.koraki };
  });
  // the checks: the knocks counted here are the measurement tool's (R.ai.trkiAvti); each car's damage is its start, what the steps
  // brought and what changed between them; the end is the damage the measurement tool wrote (to 0.01)
  const pv = { trkiAvti: ev.length, trkiAvtiR: R.ai.trkiAvti, bilanca: bil, skodaR: r(dR, 6), modeli: mod };
  pv.ok = pv.trkiAvti === pv.trkiAvtiR && bil < 1e-9 && dR <= 0.0051 && mod;
  if (!pv.ok) say(`OPOZORILO ${id} ${tid} ${raz}: preverbe ${JSON.stringify(pv)}`);
  const row = Object.assign(base, { trajanjeS: r(sec, 1), R });
  if (DO.skoda) row.skoda = {
    tekmeci: { n: riv.length, konec: riv.reduce((s, c) => s + (c.dmg || 0), 0), pripis: sk.ai, krog1: sk.aiL1 },
    igralec: P ? { konec: P.dmg || 0, pripis: sk.pl, krog1: sk.plL1, korakiZAvti: sk.knPl } : null,
    koraki: { zIgralcem: sk.knAI.igralec, zAI: sk.knAI.AI, obStrani: sk.side, igralecVTekmeca: sk.plInto, tekmecVIgralca: sk.aiInto },
    poAvtu, dogodki: { polja: ['t', 'avto', 'vir', 'partner', 'dd', 'krog'], vrstice: steps } };
  if (DO.dotiki) row.dotiki = { n: ev.length, skodaTekmecev: riv.reduce((s, c) => s + (c.dmg || 0), 0), dogodki: ev };
  row.preverbe = pv;
  return row;
}
function rnd(o, d) { const x = {}; for (const k of Object.keys(o)) x[k] = r(o[k], d); return x; }
const addTo = (t, s) => { for (const k of Object.keys(s)) t[k] = (t[k] || 0) + (s[k] || 0); return t; };

// the races summed: the damage (shares of a car's whole: 1 = 100 %) and the knocks
function aggDirke(rows) {
  const ok = rows.filter(x => !x.ni && x.R), o = { dirk: ok.length, ni: rows.length - ok.length };
  if (DO.skoda) {
    const T = { n: 0, vsota: 0, pripis: src0(), krog1: src0(), nad10: 0, naj: null, koraki: {} }, Pl = { dirk: 0, vsota: 0, pripis: { AI: 0, zid: 0, drugo: 0 }, krog1: { AI: 0, zid: 0, drugo: 0 }, korakiZAvti: 0 };
    for (const x of ok) { const s = x.skoda; if (!s) continue;
      T.n += s.tekmeci.n; T.vsota += s.tekmeci.konec; addTo(T.pripis, s.tekmeci.pripis); addTo(T.krog1, s.tekmeci.krog1); addTo(T.koraki, s.koraki);
      for (const c of s.poAvtu) { if (c.igralec) continue; if (c.konec > 0.10) T.nad10++; if (!T.naj || c.konec > T.naj.v) T.naj = { v: c.konec, model: c.model, vozilo: x.vozilo, proga: x.proga, razlicica: x.razlicica }; }
      if (s.igralec) { Pl.dirk++; Pl.vsota += s.igralec.konec; addTo(Pl.pripis, s.igralec.pripis); addTo(Pl.krog1, s.igralec.krog1); Pl.korakiZAvti += s.igralec.korakiZAvti; } }
    const pct = (s, n) => { const x = {}; for (const k of Object.keys(s)) x[k] = n ? r(100 * s[k] / n, 2) : null; return x; };
    o.skoda = {
      tekmeci: { n: T.n, vsota: r(T.vsota, 4), povprecjePct: T.n ? r(100 * T.vsota / T.n, 2) : null, najvecPct: T.naj ? r(100 * T.naj.v, 2) : null,
        najvecKje: T.naj ? [T.naj.model, T.naj.vozilo, T.naj.proga, T.naj.razlicica].join(' ') : null, nad10: T.nad10,
        pripis: rnd(T.pripis, 4), pripisPct: pct(T.pripis, T.n), krog1: rnd(T.krog1, 4), koraki: T.koraki },
      igralec: { dirk: Pl.dirk, vsota: r(Pl.vsota, 4), povprecjePct: Pl.dirk ? r(100 * Pl.vsota / Pl.dirk, 2) : null, pripis: rnd(Pl.pripis, 4), pripisPct: pct(Pl.pripis, Pl.dirk), krog1: rnd(Pl.krog1, 4), korakiZAvti: Pl.korakiZAvti } };
  }
  if (DO.dotiki) {
    const ev = []; let dmg = 0; for (const x of ok) if (x.dotiki) { for (const e of x.dotiki.dogodki) ev.push(e); dmg += x.dotiki.skodaTekmecev; }
    // (the classes on the written values, as the diagnosis had them; a knock without the other car is neither from behind nor at the side)
    const rear = (e) => fin(e.lat) && fin(e.gap) && Math.abs(e.lat) < 1.4 && e.gap > 0, side = (e) => fin(e.lat) && Math.abs(e.lat) >= 1.4;
    const q = (a, p) => a.length ? a[Math.min(a.length - 1, Math.floor(p * a.length))] : null;
    const imp = ev.map(e => e.imp).filter(fin).sort((a, b) => a - b), dv = ev.map(e => e.dv).filter(fin).sort((a, b) => a - b);
    const tk = { nos: 0, rep: 0, bok: 0 }; let sT = 0; for (const e of ev) if (e.tocka) { tk[e.tocka]++; sT++; }
    o.dotiki = { n: ev.length, krog1: ev.filter(e => e.lap <= 1).length, odZadaj: ev.filter(rear).length, obStrani: ev.filter(side).length, zaviral: ev.filter(e => e.brk > 0.05).length,
      zIgralcem: ev.filter(e => e.oIgralec === true).length, brezPartnerja: ev.filter(e => e.o == null).length, tocka: tk, sTocko: sT,
      sunek: { p50: q(imp, 0.5), p90: q(imp, 0.9), p999: q(imp, 0.999) }, dv: { p50: r(q(dv, 0.5), 2), p90: r(q(dv, 0.9), 2), brez: ev.length - dv.length }, skodaTekmecev: r(dmg, 4) };
  }
  return o;
}

// ---- the race check of tests/nova.test.js (pack), on a seed: 0 is the test's; s draws its own numbers (as the diagnosis did)
function paket(tid, phys, v, s) {
  const spec = specOf(VAR, phys === 'cs' ? '' : v), C = coreOf(patched(spec)), t0 = Date.now(); C.setTest(null);
  Math.random = seeded(s === 0 ? 64 : 64 + 7919 * s);
  const T = new C.Track(C.TRACKS.find(d => d.id === tid));
  const race = new C.Race(T, { numAI: 12, playerGrid: 12, laps: 5, playerModel: C.MODELS[4], assist: 2, seed: s === 0 ? 9 : 9 + s, difficulty: 1, damage: 2, phys });
  race.start();
  const P = race.player, idx = new Map(race.cars.map((c, i) => [c, i])), own = race._nv1V ? race._nv1V.size : 0, ownP = !!P.vprof;
  const kind = (c) => { const lx = (c.contactX - c.x) * Math.cos(c.h) + (c.contactZ - c.z) * Math.sin(c.h), len = c.m.len; return lx > 0.3 * len ? 'nos' : lx < -0.3 * len ? 'rep' : 'bok'; };
  const pc = new Map(), ps = new Map(), ev = [], k0 = s === 0 ? 1000 : 1000 + 104729 * s; let hits = 0, slides = 0, nan = false, kerb = 0, tot = 0;
  for (let k = 1; k <= 150 / DT; k++) {
    Math.random = seeded(k0 + k);
    C.aiControl(P, race, DT); race.step(DT);
    const hit = race.cars.filter(c => c.hitCar > 0);
    for (const c of race.cars) {
      if (!Number.isFinite(c.x + c.z + c.vx + c.vz + c.w)) nan = true;
      const h = c.hitCar > 3;
      if (h && !pc.get(c)) {
        hits++; const par = hit.filter(o => o !== c && o.contactX === c.contactX && o.contactZ === c.contactZ), t = k * DT;
        ev.push({ t, avto: idx.get(c), model: c.m.id, igralec: !!c.isPlayer, partnerji: par.map(o => idx.get(o)), razred: c === P || par.includes(P) ? 'igralec' : par.length ? 'aiAi' : 'brezPara',
          tocka: kind(c), tockaZnana: fin(c.contactX) && fin(c.contactZ), imp: c.hitCar, s: (c.q && c.q.i >= 0 ? c.q.i : 0) * T.ds, v: c.speed * 3.6, okno: t < 10 ? 0 : t < 30 ? 1 : t < 60 ? 2 : 3 });
      }
      pc.set(c, h); c.hitCar = 0;
      const sl = Math.abs(c.beta || 0) > 0.7 && c.speed > 8; if (sl && !ps.get(c)) slides++; ps.set(c, sl);
      if (!c.isPlayer) { tot++; if (c.onCurb) kerb++; }
    }
  }
  C.setTest(null);
  const cnt = (f) => ev.filter(f).length, imps = ev.map(e => e.imp).sort((a, b) => a - b), q = (p) => imps.length ? imps[Math.min(imps.length - 1, Math.floor(p * imps.length))] : null;
  const by = (f) => ({ igralec: cnt(e => f(e) && e.razred === 'igralec'), aiAi: cnt(e => f(e) && e.razred === 'aiAi'), brezPara: cnt(e => f(e) && e.razred === 'brezPara') });
  const tockaAiAi = { nos: cnt(e => e.razred === 'aiAi' && e.tocka === 'nos'), rep: cnt(e => e.razred === 'aiAi' && e.tocka === 'rep'), bok: cnt(e => e.razred === 'aiAi' && e.tocka === 'bok') };
  return { proga: tid, fizika: phys, varianta: phys === 'cs' ? '-' : (v || '-'), koda: spec || '-', seme: s, igralecModel: P.m.id, lastniProfili: own, lastenIgralec: ownP,
    dotiki: hits, zdrsi: slides, nan, premika: race.cars.filter(c => c.speed > 5).length, n: race.cars.length, robnik: tot ? kerb / tot : null,
    razredi: by(() => true), tocka: { nos: cnt(e => e.tocka === 'nos'), rep: cnt(e => e.tocka === 'rep'), bok: cnt(e => e.tocka === 'bok') }, tockaAiAi, rr: tockaAiAi.nos + tockaAiAi.rep,
    okna: [[0, 10], [10, 30], [30, 60], [60, 150]].map(([a, b], i) => Object.assign({ od: a, do: b }, by(e => e.okno === i))),
    sunek: { p50: r(q(0.5), 3), p90: r(q(0.9), 3), max: r(q(1), 3) }, trajanjeS: r((Date.now() - t0) / 1000, 1),
    dogodki: ev.map(e => Object.assign({}, e, { t: r(e.t, 4), imp: r(e.imp, 4), s: r(e.s, 1), v: r(e.v, 1) })) };
}
function aggPreizkus(rows) {
  const groups = new Map(), out = [];
  for (const x of rows) { const k = x.proga + '|' + x.fizika + '|' + x.varianta; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(x); }
  for (const g of groups.values()) {
    const x0 = g[0], m = (f) => r(g.reduce((a, x) => a + f(x), 0) / g.length, 2);
    const o = { proga: x0.proga, fizika: x0.fizika, varianta: x0.varianta, koda: x0.koda, semena: g.map(x => x.seme).join(' '), dotiki: g.map(x => x.dotiki).join(' '), povp: m(x => x.dotiki),
      aiAi: m(x => x.razredi.aiAi), igralec: m(x => x.razredi.igralec), brezPara: m(x => x.razredi.brezPara), rr: m(x => x.rr), zdrsi: g.map(x => x.zdrsi).join(' '),
      robnikPct: r(100 * g.reduce((a, x) => a + (x.robnik || 0), 0) / g.length, 2), nan: g.some(x => x.nan), vsiPremika: g.every(x => x.premika === x.n), lastniProfili: g.map(x => x.lastniProfili).join(' ') };
    if (x0.fizika === 'nova') {
      // the test's criteria against cs on the same track and seed: knocks at most 1.5 x cs's + 20, at most 6 slides, nothing NaN,
      // every car moving; the kerbs 6 % of the time or more (cs's under 3 %)
      const cs = g.map(x => rows.find(y => y.fizika === 'cs' && y.proga === x.proga && y.seme === x.seme) || null);
      if (cs.every(Boolean)) {
        const okK = g.map((x, i) => !x.nan && x.premika === x.n && x.dotiki <= 1.5 * cs[i].dotiki + 20 && x.zdrsi <= 6), okR = g.map((x, i) => x.robnik >= 0.06 && cs[i].robnik < 0.03);
        Object.assign(o, { csDotiki: cs.map(y => y.dotiki).join(' '), meja: cs.map(y => 1.5 * y.dotiki + 20).join(' '), vMeji: okK.filter(Boolean).length + '/' + g.length, robnikOk: okR.filter(Boolean).length + '/' + g.length });
      }
    }
    out.push(o);
  }
  return out;
}

// ---- the autopilot's lap alone on Bathurst (lap of tests/nova.test.js; the wall and the time off the road as the diagnosis had them)
function krog(phys, v) {
  const spec = specOf(VAR, phys === 'cs' ? '' : v), C = coreOf(patched(spec)), t0 = Date.now(); C.setTest(null);
  Math.random = seeded(5);
  const T = new C.Track(C.TRACKS.find(d => d.id === 'bathurst'));
  const race = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 2, playerModel: C.MODELS[4], assist: 2, seed: 3, difficulty: 1, damage: 2, phys });
  race.start();
  const P = race.player, own = !!P.vprof; let zid = 0, on = false, off = 0, k;
  for (k = 1; k <= 400 / DT && P.lapTimes.length < 2; k++) {
    Math.random = seeded(1000 + k); C.aiControl(P, race, DT); race.step(DT);
    const h = (P.hitWall || 0) > 0; if (h && !on) zid++; on = h; P.hitWall = 0;
    if (P.lapTimes.length === 1 && P.q && Math.abs(P.q.d) > (T.hw ? T.hw[P.q.i] : 99)) off += DT;
  }
  C.setTest(null);
  return { fizika: phys, varianta: phys === 'cs' ? '-' : (v || '-'), koda: spec || '-', igralecModel: P.m.id, lastenProfil: own, krog1: P.lapTimes[0] == null ? null : P.lapTimes[0], krog2: P.lapTimes[1] == null ? null : P.lapTimes[1],
    zid, izvenS: r(off, 3), koraki: k - 1, trajanjeS: r((Date.now() - t0) / 1000, 1) };
}
function aggKrog(rows) {
  const cs = rows.find(y => y.fizika === 'cs');
  return rows.map(x => { const o = { fizika: x.fizika, varianta: x.varianta, koda: x.koda, krog1: r(x.krog1, 3), krog2: r(x.krog2, 3), zid: x.zid, izvenS: x.izvenS, lastenProfil: x.lastenProfil };
    if (x.fizika === 'nova' && cs) { const ok = x.krog2 > 0 && cs.krog2 > 0; o.razmerje = ok ? r(x.krog2 / cs.krog2, 4) : null; o.ok = ok && Math.abs(x.krog2 / cs.krog2 - 1) < 0.04; }
    return o; });
}

// ---- the rivals' profile against each model's limit
const IZBOR = ['pico', 'kaze', 'vortex', 'strega', 'tiger', 'formula', 'titan', 'cisterna', 'goljat', 'bizon'];
const aiBody = (M) => !M.glb || !!(M.def && M.def.look);
let MI = null;
// the models the AI drives (as the game's race picks them); the field's: in the field of a vehicle the player can drive (or in its
// fill, when it has a field size); the general: the first four, the rivals of a race without a field; one make: a race of one model
function modelInfo() {
  if (MI) return MI;
  const XC = core0(), byId = (id) => XC.MODELS.find(m => m.id === id);
  const modelsOf = (ids) => { if (!ids) return null; const out = []; for (const id of ids) { const M = byId(id); if (M && aiBody(M) && !M.retired) out.push(M); } return out.length ? out : null; };
  const polje = new Set();
  for (const pm of XC.MODELS) { if (pm.hidden || pm.retired || pm.oneMake) continue; const F = modelsOf(pm.field); if (!F) continue; for (const M of F) polje.add(M.id); const Fl = pm.fieldN ? modelsOf(pm.fill) : null; if (Fl) for (const M of Fl) polje.add(M.id); }
  const all = XC.MODELS.filter(m => !m.hidden && !m.retired && aiBody(m)).map(m => m.id);
  const why = (id) => { const M = byId(id); return !M ? 'ni modela' : M.hidden ? 'skrit model' : M.retired ? 'upokojen model' : !aiBody(M) ? 'brez telesa za AI' : null; };
  return (MI = { all, polje, brez: new Set(XC.MODELS.slice(0, 4).map(m => m.id)), enModel: (id) => !!(byId(id) || {}).oneMake, why });
}
const stat = (pairs) => {
  const v = pairs.filter(p => fin(p[0])); if (!v.length) return { n: 0 };
  const n = v.length, m = v.reduce((a, p) => a + p[0], 0) / n, sd = Math.sqrt(v.reduce((a, p) => a + (p[0] - m) * (p[0] - m), 0) / n);
  let lo = v[0], hi = v[0]; for (const p of v) { if (p[0] < lo[0]) lo = p; if (p[0] > hi[0]) hi = p; }
  return { n, povp: r(m, 4), sd: r(sd, 4), cv: m ? r(sd / m, 4) : null, min: r(lo[0], 4), minId: lo[1], max: r(hi[0], 4), maxId: hi[1] };
};
function profil(ids) {
  const I = modelInfo(), chosen = ids || I.all;
  for (const id of chosen) if (!I.all.includes(id)) throw new Error('model ' + id + ' ni med modeli AI: ' + (I.why(id) || 'neznano'));
  const XC = coreOf(patched(specOf(VAR, 'izvoz'))), X = globalThis.__nv; delete globalThis.__nv;
  if (!X || typeof X.nv1Prof !== 'function') throw new Error('funkcije profila niso izvozene');
  const T = meritve(DIRKE), K = X.CSK, out = [];
  // the limit of a rival's car (the AI's aid, skill 1): the most lateral of a slow steering ramp at 60, 100 and 160 km/h, the mean
  // and the most of a stop from 100 km/h; old: the car held on the original model (as a car that has met the rain). A speed over the
  // car's top speed (a run on full power from a standstill) is not measured: a ramp from there only sees the car slowing down
  const meas = (id, old) => { const S = { ai: true, stari: old }, o = {}, ts = T.topSpeed(id, S);
    o.najHitrost = ts && !ts.ni && fin(ts.kmh) ? ts.kmh : null; o.najHitrostUstaljena = o.najHitrost != null ? !!ts.ustaljeno : null;   // (false: still faster after the run's 150 s)
    for (const v of [60, 100, 160]) { if (o.najHitrost != null && o.najHitrost < v) { o['b' + v] = null; o['b' + v + 'Ni'] = 'najvisja hitrost ' + o.najHitrost + ' km/h'; continue; }
      const x = T.ramp(id, v, S); o['b' + v] = x && !x.ni && fin(x.najG) ? x.najG : null; if (x && x.ni) o['b' + v + 'Ni'] = String(x.ni); }
    const b = T.brake(id, 100, S); o.z100 = b && !b.ni && fin(b.srednjiG) ? b.srednjiG : null; o.z100Naj = b && !b.ni && fin(b.najG) ? b.najG : null; if (b && b.ni) o.z100Ni = String(b.ni);
    return o; };
  // the profile's lateral at v: min(lat (1 + aero v^2), wM v) (speedProfile); its share of the limit, with and without the cap wM
  const share = (pr, m) => { const o = {};
    for (const v of [60, 100, 160]) { const u = v / 3.6, a = pr.lat * (1 + pr.aero * u * u), w = pr.wM * u, n = m['b' + v]; o['b' + v] = n ? r(Math.min(a, w) / G / n, 4) : null; o['b' + v + 'Brez'] = n ? r(a / G / n, 4) : null; o['om' + v] = w < a; }
    o.z100 = m.z100 ? r(pr.br / G / m.z100, 4) : null; return o; };
  const rp = (p) => ({ lat: r(p.lat, 4), br: r(p.br, 4), aero: p.aero, wM: r(p.wM, 4) });
  for (const id of chosen) {
    const M = XC.MODELS.find(m => m.id === id), c = new XC.Car(M, { phys: 'nova', assist: K.aiAssist, skill: 1 });
    const Pa = c.arc || X.ARC[M.id] || X.ARC.kaze, N = c.nv1; let Cl = N && N.c; if (!Cl || Cl.am !== Pa.amax || Cl.m !== c.m) Cl = X.nv1Class(c, Pa);
    const p = X.nv1Prof(c, K.aiLatA, 1), aero = M.aero || 0, wM = K.aiWmax * (X.CSP[M.id] || X.CSP.kaze).w, AR = X.ARC[M.id] || X.ARC.kaze;
    const pr = { novi: { lat: p.lat, br: p.br, aero, wM }, stariPolje: { lat: K.aiLatA * AR.amax / 1.8, br: K.aiBrakeA * (M.brakeK || 1), aero, wM }, stariSplosni: { lat: K.aiLatA, br: K.aiBrakeA, aero: 0, wM: K.aiWmax } };
    const mN = meas(id, false), mS = meas(id, true);
    out.push({ id, polje: I.polje.has(id), brezPolja: I.brez.has(id), enModel: I.enModel(id), mu: r(Cl.mu, 4), zavoraOsi: r(X.nv1Brk(c, Cl), 4),
      profili: { novi: rp(pr.novi), stariPolje: rp(pr.stariPolje), stariSplosni: rp(pr.stariSplosni) }, novModel: rnd4(mN), starModel: rnd4(mS),
      delez: { novi: share(pr.novi, mN), stariPolje: share(pr.stariPolje, mS), stariSplosni: share(pr.stariSplosni, mS), stariPoljeNaNovem: share(pr.stariPolje, mN), stariSplosniNaNovem: share(pr.stariSplosni, mN) } });
    say(`profil ${id}: novi ${out[out.length - 1].delez.novi.b100} / ${out[out.length - 1].delez.novi.z100}`);
  }
  return out;
}
function rnd4(o) { const x = {}; for (const k of Object.keys(o)) x[k] = typeof o[k] === 'number' ? r(o[k], 4) : o[k]; return x; }
function aggProfil(rows) {
  const I = modelInfo(), KS = ['novi', 'stariPolje', 'stariSplosni', 'stariPoljeNaNovem', 'stariSplosniNaNovem'], MS = ['b60', 'b100', 'b160', 'z100', 'b60Brez', 'b100Brez', 'b160Brez'];
  const sub = { vsi: () => true, polje: (x) => x.polje || x.enModel, brezPolja: (x) => x.brezPolja }, skupine = {};
  for (const k of KS) { skupine[k] = {};
    for (const [sn, sf] of Object.entries(sub)) { const g = rows.filter(sf), o = { modelov: g.length }; for (const m of MS) o[m] = stat(g.map(x => [x.delez[k][m], x.id])); for (const v of [60, 100, 160]) o['om' + v] = g.filter(x => x.delez[k]['om' + v]).length; skupine[k][sn] = o; } }
  const izbor = IZBOR.map(id => { const x = rows.find(y => y.id === id); if (!x) return { id, ni: I.why(id) || 'ni bil izbran (--modeli)' };
    const s = (k) => ({ b100: x.delez[k].b100, z100: x.delez[k].z100 });
    return { id, polje: x.polje, brezPolja: x.brezPolja, enModel: x.enModel, novi: s('novi'), stariPolje: s('stariPolje'), stariSplosni: s('stariSplosni'), stariPoljeNaNovem: s('stariPoljeNaNovem'), stariSplosniNaNovem: s('stariSplosniNaNovem'),
      novModel: { b100: x.novModel.b100, z100: x.novModel.z100 }, starModel: { b100: x.starModel.b100, z100: x.starModel.z100 } }; });
  return { modelov: rows.length, skupine, izbor };
}

// ---- several processes: each writes its part, the parts are joined in the jobs' order (the order one process would have)
function fan(jobs, n) {
  return new Promise((res, rej) => {
    const kids = new Set(); let next = 0, done = 0, failed = false;
    if (!jobs.length) return res();
    const stop = (e) => { if (failed) return; failed = true; for (const k of kids) k.kill(); rej(e); };
    const launch = () => {
      while (!failed && kids.size < n && next < jobs.length) {
        const j = jobs[next++], ch = cp.spawn(process.execPath, [__filename].concat(j.args), { stdio: ['ignore', 'inherit', 'inherit'], env: Object.assign({}, process.env, { V1T_OTROK: '1' }) });
        kids.add(ch); say('zacetek: ' + j.ime);
        ch.on('error', stop);
        ch.on('exit', (code, sig) => { kids.delete(ch); if (failed) return; if (code !== 0) return stop(new Error('posel ' + j.ime + ': izhod ' + (code == null ? sig : code)));
          done++; say(`konec: ${j.ime} (${done}/${jobs.length})`); if (done === jobs.length) res(); else launch(); });
      }
    };
    launch();
  });
}
async function parallel(rows) {
  const jobs = [], pass = [], skip = new Set(['--json', '--csv', '--vzporedno', '--vozila', '--paketProge', '--fizike', '--variante', '--modeli']);
  for (const [k, v] of Object.entries(A)) if (!skip.has(k)) pass.push(k, v);
  const stem = A['--json'].replace(/\.gz$/, '').replace(/\.json$/, '');
  const add = (ime, deli, extra) => { const f = stem + '.' + jobs.length + '.tmp.json'; jobs.push({ ime, f, args: [deli].concat(pass, extra, ['--json', f]) }); };
  if (DIRKE) for (const id of VOZILA) add('dirke ' + id, PARTS.filter(p => p === 'skoda' || p === 'dotiki').join(','), ['--vozila', id]);
  if (DO.preizkus) for (const tid of PPROGE) for (const f of FIZ) for (const v of FV(f)) add(`preizkus ${tid} ${f} ${v}`, 'preizkus', ['--paketProge', tid, '--fizike', f, '--variante', v]);
  if (DO.krog) for (const f of FIZ) for (const v of FV(f)) add(`krog ${f} ${v}`, 'krog', ['--fizike', f, '--variante', v]);
  if (DO.profil) { const ids = MODELI || modelInfo().all, per = Math.ceil(ids.length / Math.min(NPAR, ids.length)); for (let i = 0; i < ids.length; i += per) add('profil ' + (i / per + 1), 'profil', ['--modeli', ids.slice(i, i + per).join(',')]); }
  fs.mkdirSync(path.dirname(path.resolve(stem)), { recursive: true });
  try {
    await fan(jobs, NPAR);
    for (const j of jobs) { const o = readJson(j.f); for (const p of Object.keys(rows)) if (o.vrstice && o.vrstice[p]) for (const x of o.vrstice[p]) rows[p].push(x); }
  } finally { for (const j of jobs) try { fs.unlinkSync(j.f); } catch (e) { /* (not written) */ } }
}

// ---- the output
const POGOJI = {
  dirke: 'dirke orodja tools/nova/v1-meritve.js (aiRace): 5 krogov, 7 tekmecev, igralec na avtopilotu igre (pomoc visoka), skoda 2; osnova: tezavnost srednja, start z zadnjega mesta; kavlja pred in po samo gledata (brez nakljucnih stevil, brez ponastavitev)',
  skoda: 'skoda avta (0..1) po vsakem koraku; prirast nad 1e-9 je pripisan najblizjemu drugemu avtu z dotikom v istem koraku (igralec ali AI), sicer zidu, sicer drugo; 1. krog: krog avta <= 1; povprecje v % na tekmeca (na dirko za igralca); koraki: koraki s skodo tekmeca od drugega avta',
  dotiki: 'dotik: hitCar tekmeca nad 3, enkrat na stik (kot trkiAvti meritev); drugi avto: najblizji s hitCar nad 3; od zadaj: |bocni razmik| < 1.4 m in drugi avto spredaj; ob strani: |bocni razmik| >= 1.4 m; zaviral: zavora tekmeca > 0.05; sunek: hitCar (na 0.1); razlika hitrosti v km/h',
  preizkus: 'kot pack() v tests/nova.test.js: 12 tekmecev, 150 s, pomoc 2, tezavnost 1, skoda 2; seme 0 = test (Math.random 64, dirka 9, korak 1000+k); seme s: Math.random 64+7919 s, dirka 9+s, korak 1000+104729 s+k; merila: dotikov najvec 1.5 x cs istega semena + 20, zdrsov najvec 6, robnik tekmecev 6 % ali vec (cs pod 3 %)',
  krog: 'kot lap() v tests/nova.test.js: Bathurst brez tekmecev, 2 kroga, pomoc 2; meri se 2. krog, merilo |nova/cs - 1| < 0.04; zid: dotiki zidu (hitWall > 0, enkrat na stik); izvenS: cas 2. kroga s sredino avta zunaj ceste',
  profil: 'bocni profila pri v: min(lat (1 + aero v^2), wM v) (speedProfile); delez: ta bocni / najvecji bocni modela pri v (pocasna rampa volana); zavore: zavorni profila / srednji pojemek modela pri zaviranju s 100 km/h; novi: nv1Prof (lat 18.5, zavore 1); stari polje: 18.5 amax/1.8, 12.5 brakeK, aero modela, 1.2 CSP.w; stari splosni: 18.5, 12.5, aero 0, 1.2; avto tekmeca: pomoc CSK.aiAssist, skill 1; star model: avto drzan na izvirnem modelu',
};
function head() {
  const git = (a) => { try { return cp.execFileSync('git', ['-C', ROOT].concat(a), { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch (e) { return null; } };
  const now = new Date(); let lj = null; try { lj = now.toLocaleString('sl-SI', { timeZone: 'Europe/Ljubljana' }); } catch (e) { lj = null; }
  const st = git(['status', '--porcelain', '--', 'js']), shown = [PARTS.join(',')];
  for (const [k, v] of Object.entries(A)) shown.push(k, k === '--json' || k === '--csv' || k === '--krogiIz' ? path.basename(v) : v);
  return { orodje: 'tools/nova/v1-tekmeci.js', kodaIgre: process.env.GAME_ROOT ? path.basename(ROOT) : 'ta delovna kopija', commit: git(['rev-parse', 'HEAD']), veja: git(['rev-parse', '--abbrev-ref', 'HEAD']),
    spremembeJs: st ? st.split('\n').map(l => l.trim()).filter(Boolean) : [], datum: now.toISOString(), datumLj: lj, node: process.version, deli: PARTS, argumenti: shown.join(' '), varianta: specOf(VAR) || '-',
    pogoji: Object.fromEntries(Object.entries(POGOJI).filter(([k]) => k === 'dirke' ? DIRKE : DO[k])) };
}
function summary(rows) {
  const P = {};
  if (DIRKE) { P.dirke = {}; for (const raz of RAZ) P.dirke[raz] = aggDirke(rows.dirke.filter(x => x.razlicica === raz)); if (RAZ.length > 1) P.dirke.skupaj = aggDirke(rows.dirke);
    const w = rows.dirke.filter(x => x.preverbe); P.preverbe = { dirk: w.length, vRedu: w.filter(x => x.preverbe.ok).length }; }
  if (DO.preizkus) P.preizkus = aggPreizkus(rows.preizkus);
  if (DO.krog) P.krog = aggKrog(rows.krog);
  if (DO.profil) P.profil = aggProfil(rows.profil);
  return P;
}
function flat(o, pre, out) {
  for (const [k, v] of Object.entries(o)) { const key = pre ? pre + '.' + k : k;
    if (Array.isArray(v)) out[key] = v.every(e => e == null || typeof e !== 'object') ? v.map(e => e == null ? '' : e).join(' ') : JSON.stringify(v);
    else if (v && typeof v === 'object') flat(v, key, out); else out[key] = v; }
  return out;
}
function csv(rows) {
  const fl = rows.map(x => flat(x, '', {})), keys = [], seen = new Set();
  for (const f of fl) for (const k of Object.keys(f)) if (!seen.has(k)) { seen.add(k); keys.push(k); }
  const esc = (v) => { if (v == null || (typeof v === 'number' && !fin(v))) return ''; if (typeof v === 'boolean') return v ? '1' : '0'; const s = String(v); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return [keys.join(',')].concat(fl.map(f => keys.map(k => esc(f[k])).join(','))).join('\n') + '\n';
}
function writeCsv(out) {
  const p = A['--csv'], V = out.vrstice, P = out.povzetek, w = (name, rows) => fs.writeFileSync(p + '-' + name + '.csv', csv(rows));
  fs.mkdirSync(path.dirname(path.resolve(p)), { recursive: true });
  const raceRow = (x, part) => Object.assign({ vozilo: x.vozilo, proga: x.proga, razlicica: x.razlicica, ni: x.ni || null }, x.ni ? {} : aggDirke([x])[part], x.preverbe ? { preverbe: x.preverbe.ok } : {});
  for (const part of ['skoda', 'dotiki']) if (DO[part]) { w(part, V.dirke.map(x => raceRow(x, part))); w(part + '-povzetek', Object.entries(P.dirke).map(([k, a]) => Object.assign({ razlicica: k, dirk: a.dirk, ni: a.ni }, a[part]))); }
  if (DO.preizkus) { w('preizkus', V.preizkus.map(x => { const o = Object.assign({}, x); delete o.dogodki; return o; })); w('preizkus-povzetek', P.preizkus); }
  if (DO.krog) { w('krog', V.krog); w('krog-povzetek', P.krog); }
  if (DO.profil) { w('profil', V.profil); const rows = [];
    for (const [k, g] of Object.entries(P.profil.skupine)) for (const [sn, o] of Object.entries(g)) for (const m of Object.keys(o)) if (o[m] && typeof o[m] === 'object') rows.push(Object.assign({ kombinacija: k, skupina: sn, metrika: m, modelov: o.modelov }, o[m]));
    w('profil-povzetek', rows); }
}
function show(out, Pr) {
  const P = Pr || out.povzetek, Ls = [], f = (x, d = 2) => x == null || !fin(Number(x)) ? '-' : Number(x).toFixed(d);
  Ls.push(`v1-tekmeci: koda ${out.kodaIgre} ${(out.commit || '?').slice(0, 7)} (${out.veja || '?'})${out.spremembeJs.length ? ', nevpisane spremembe v js: ' + out.spremembeJs.length : ''}; varianta ${out.varianta}; ${out.trajanjeS} s`);
  if (P.dirke) for (const [raz, a] of Object.entries(P.dirke)) {
    if (a.skoda) { const t = a.skoda.tekmeci, p = a.skoda.igralec, kk = t.koraki;
      Ls.push(`skoda ${raz} (${a.dirk} dirk${a.ni ? ', ' + a.ni + ' brez' : ''}): tekmeci ${f(t.vsota)} (${f(t.povprecjePct)} % na tekmeca, najvec ${f(t.najvecPct, 1)} %, nad 10 %: ${t.nad10}) = igralec ${f(t.pripis.igralec)} / AI ${f(t.pripis.AI)} / zid ${f(t.pripis.zid)} / drugo ${f(t.pripis.drugo)}; 1. krog ${f(t.krog1.igralec + t.krog1.AI + t.krog1.zid + t.krog1.drugo)} = ${f(t.krog1.igralec)} / ${f(t.krog1.AI)} / ${f(t.krog1.zid)} / ${f(t.krog1.drugo)}`);
      Ls.push(`  igralec ${f(p.vsota)} (${f(p.povprecjePct)} % na dirko) = AI ${f(p.pripis.AI)} / zid ${f(p.pripis.zid)} / drugo ${f(p.pripis.drugo)}; koraki tekmecev s skodo od igralca ${kk.zIgralcem || 0} (ob strani ${kk.obStrani || 0}, igralec v tekmeca ${kk.igralecVTekmeca || 0}, tekmec v igralca ${kk.tekmecVIgralca || 0}), od AI ${kk.zAI || 0}`); }
    if (a.dotiki) { const d = a.dotiki;
      Ls.push(`dotiki ${raz}: ${d.n} (1. krog ${d.krog1}, od zadaj ${d.odZadaj}, ob strani ${d.obStrani}, z igralcem ${d.zIgralcem}, zaviral ${d.zaviral}, brez drugega avta ${d.brezPartnerja}); sunek ${f(d.sunek.p50, 1)}/${f(d.sunek.p90, 1)}/${f(d.sunek.p999, 1)}; razlika hitrosti ${f(d.dv.p50, 1)}/${f(d.dv.p90, 1)} km/h; skoda tekmecev ${f(d.skodaTekmecev)}`); }
  }
  if (P.preverbe) Ls.push(`preverbe dirk: ${P.preverbe.vRedu}/${P.preverbe.dirk} v redu`);
  if (P.preizkus) for (const g of P.preizkus) Ls.push(`preizkus ${g.proga} ${g.fizika} ${g.varianta}: semena ${g.semena}: dotikov ${g.dotiki} (povp ${f(g.povp, 1)}; AI-AI ${f(g.aiAi, 1)}, igralec ${f(g.igralec, 1)}, brez para ${f(g.brezPara, 1)}); zdrsov ${g.zdrsi}; robnik ${f(g.robnikPct, 1)} %; lastni profili ${g.lastniProfili}${g.vMeji ? `; meja ${g.meja}: v meji ${g.vMeji}, robnik ${g.robnikOk}` : ''}`);
  if (P.krog) for (const x of P.krog) Ls.push(`krog ${x.fizika} ${x.varianta}: ${f(x.krog1)} / ${f(x.krog2)} s, zid ${x.zid}, izven ${f(x.izvenS, 1)} s, lasten profil ${x.lastenProfil ? 'da' : 'ne'}${x.razmerje != null ? `; nova/cs ${f(x.razmerje, 3)}: ${x.ok ? 'v meji' : 'izven meje'}` : ''}`);
  if (P.profil) { const S = P.profil.skupine, line = (k, sn) => { const o = S[k][sn]; return `${k} ${sn} (${o.modelov}): bocni 60/100/160 ${f(o.b60.povp, 3)}/${f(o.b100.povp, 3)}/${f(o.b160.povp, 3)} (cv100 ${f(100 * (o.b100.cv || 0), 1)} %), zavore ${f(o.z100.povp, 3)} (cv ${f(100 * (o.z100.cv || 0), 1)} %)`; };
    Ls.push(`profil (${P.profil.modelov} modelov; delezi meje modela):`);
    for (const [k, sn] of [['novi', 'vsi'], ['stariPolje', 'polje'], ['stariPolje', 'vsi'], ['stariSplosni', 'brezPolja'], ['stariPoljeNaNovem', 'polje'], ['stariSplosniNaNovem', 'brezPolja']]) Ls.push('  ' + line(k, sn));
    for (const x of P.profil.izbor) Ls.push(x.ni ? `  ${x.id}: ${x.ni}` : `  ${x.id}${x.polje ? ' polje' : ''}${x.brezPolja ? ' splosni' : ''}${x.enModel ? ' en model' : ''}: novi ${f(x.novi.b100, 3)}/${f(x.novi.z100, 3)}, stari polje ${f(x.stariPolje.b100, 3)}/${f(x.stariPolje.z100, 3)}, stari splosni ${f(x.stariSplosni.b100, 3)}/${f(x.stariSplosni.z100, 3)}; meja novi ${f(x.novModel.b100, 3)} g / ${f(x.novModel.z100, 3)} g, stari ${f(x.starModel.b100, 3)} g / ${f(x.starModel.z100, 3)} g`); }
  return Ls.join('\n') + '\n';
}

async function main() {
  // a wrong edit or a missing track stops the run before the long work
  edits(specOf(VAR)); for (const v of VARIANTE) edits(specOf(v));
  patched(VAR); if (DO.preizkus || DO.krog) for (const v of VARIANTE) patched(specOf(VAR, v)); if (DO.profil) patched(specOf(VAR, 'izvoz'));
  const C = core0();
  if (DIRKE) { for (const id of VOZILA) if (!C.MODELS.find(m => m.id === id)) throw new Error('ni vozila: ' + id); for (const tid of PROGE) if (!C.TRACKS.find(d => d.id === tid)) throw new Error('ni proge: ' + tid); }
  if (DO.preizkus) for (const tid of PPROGE) if (!C.TRACKS.find(d => d.id === tid)) throw new Error('ni proge: ' + tid);
  if (DO.krog && !C.TRACKS.find(d => d.id === 'bathurst')) throw new Error('ni proge: bathurst');
  const rows = { dirke: [], preizkus: [], krog: [], profil: [] };
  if (NPAR > 1 && !CHILD) await parallel(rows);
  else {
    if (DIRKE) for (const id of VOZILA) for (const tid of PROGE) for (const raz of RAZ) { const x = dirka(id, tid, raz); rows.dirke.push(x);
      say(x.ni ? `dirka ${id} ${tid} ${raz}: ${x.ni}` : `dirka ${id} ${tid} ${raz}: skoda tekmecev ${f2(x.R.avti.filter(c => !c.igralec).reduce((s, c) => s + (c.skoda || 0), 0))}, igralca ${f2(x.R.avti.find(c => c.igralec).skoda)}, dotikov tekmecev ${x.preverbe.trkiAvti} (${x.trajanjeS} s)`); }
    if (DO.preizkus) for (const tid of PPROGE) for (const f of FIZ) for (const v of FV(f)) for (const s of SEMENA) { const x = paket(tid, f, v, s); rows.preizkus.push(x);
      say(`preizkus ${tid} ${f} ${x.varianta} seme ${s}: ${x.dotiki} dotikov (AI-AI ${x.razredi.aiAi}, igralec ${x.razredi.igralec}), ${x.zdrsi} zdrsov, robnik ${(100 * (x.robnik || 0)).toFixed(1)} % (${x.trajanjeS} s)`); }
    if (DO.krog) for (const f of FIZ) for (const v of FV(f)) { const x = krog(f, v); rows.krog.push(x); say(`krog ${f} ${x.varianta}: ${f2(x.krog1)} / ${f2(x.krog2)} s, zid ${x.zid} (${x.trajanjeS} s)`); }
    if (DO.profil) rows.profil = profil(MODELI);
  }
  const out = head();
  out.trajanjeS = r((Date.now() - T0) / 1000, 1);
  out.povzetek = summary(rows);
  out.vrstice = {};
  if (DIRKE) out.vrstice.dirke = rows.dirke; if (DO.preizkus) out.vrstice.preizkus = rows.preizkus; if (DO.krog) out.vrstice.krog = rows.krog; if (DO.profil) out.vrstice.profil = rows.profil;
  if (A['--json']) { const f = A['--json']; fs.mkdirSync(path.dirname(path.resolve(f)), { recursive: true });
    fs.writeFileSync(f, f.endsWith('.gz') ? zlib.gzipSync(JSON.stringify(out)) : CHILD ? JSON.stringify(out) : JSON.stringify(out, null, 1)); }
  if (CHILD) return;
  if (A['--csv']) writeCsv(out);
  RAW = true; let Pr; try { Pr = summary(rows); } finally { RAW = false; }
  process.stdout.write(show(out, Pr));
}
const f2 = (x) => x == null || !fin(x) ? '-' : x.toFixed(2);
main().catch((e) => { process.stderr.write((e && e.stack || String(e)) + '\n'); process.exit(1); });
