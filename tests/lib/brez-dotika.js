// Vožnja brez dotika (Trki C, #1627): prizori, v katerih se noben avto ničesar ne dotakne, in njihov odtis. Delo na trkih sme spremeniti
// samo to, kar se zgodi ob dotiku: odtis vsakega prizora mora ostati isti do zadnjega bita. Rabita ga tests/brez-dotika.test.js (stalni
// odtisi, način A) in tools/trki/brez-dotika.mjs (--proti <ref>: jedro dveh različic kode korak za korakom, način B).
//   odtis: sha256 čez 64-bitne zapise x, z, y, h, vx, vz, vy, w vsakega avta dirke (in prikolice: x, z, h, w) po vsakem koraku
//   dotik: hitCar, hitWall, hitDebris, xgl, cSx, cSz, csKc ali večja škoda (dmg) na kateremkoli avtu
//   prizor s celim tekom (do: 0): dotik je napaka prizora (zavrnjen, ne preskočen); prizor »do prvega dotika« (do: najmanj korakov):
//   odtis čez korake pred prvim dotikom, prej kot po `do` korakih je napaka
'use strict';
const crypto = require('crypto');
const { seeded } = require('./sim.js');
const DT = 1 / 120;
const POLJA = ['x', 'z', 'y', 'h', 'vx', 'vz', 'vy', 'w'], PRIKOLICA = ['x', 'z', 'h', 'w'];

// stalni prizori (način A): samo zamrznjeni progi Jezero in Toskana, ki se ne spreminjata (CLAUDE.md), zato se odtis premakne samo s kodo
// ali z modelom avta. cv: 1 Simulacija, 6 Realistična; phys: cs Klasična, nova Nova; rain 0..1; pit: vožnja skozi bokse
const P = (ime, o) => Object.assign({ ime, phys: 'cs', cv: 6, rain: 0, model: 'rally', numAI: 0, secs: 25, do: 0 }, o);
function stalni() {
  const L = [];
  for (const tid of ['jezero', 'toskana']) for (const phys of ['cs', 'nova']) for (const rain of [0, 1]) for (const cv of [1, 6])
    L.push(P(`${tid} ${phys} ${rain ? 'dež' : 'suho'} cv${cv}`, { tid, phys, rain, cv }));
  for (const phys of ['cs', 'nova']) L.push(P(`toskana ${phys} boksi cv6`, { tid: 'toskana', phys, pit: true, secs: 60 }));
  for (const phys of ['cs', 'nova']) L.push(P(`jezero ${phys} vlačilec s prikolico cv6`, { tid: 'jezero', phys, model: 'cisterna', do: 1200 }));
  for (const cv of [1, 6]) L.push(P(`jezero cs dirka 12 tekmecev do prvega dotika cv${cv}`, { tid: 'jezero', numAI: 12, cv, secs: 40, do: 240 }));
  return L;
}
// širši prizori (način B, proti drugi različici kode): prave proge, ki jih seje posodabljajo, zato brez stalnih odtisov: boksi (Spa), skoki
// (def.bumps: NürburgRing, Killar, Tapini), vlačilec s prikolico, beg pred policijo brez stika (Chapman's Peak), dirke do prvega dotika
function sirsi() {
  const L = [];
  for (const tid of ['spa', 'bathurst', 'nring', 'killar', 'tapini']) for (const phys of ['cs', 'nova']) for (const rain of [0, 1])
    L.push(P(`${tid} ${phys} ${rain ? 'dež' : 'suho'} cv6`, { tid, phys, rain }));
  for (const phys of ['cs', 'nova']) L.push(P(`spa ${phys} boksi cv6`, { tid: 'spa', phys, pit: true, secs: 120 }));
  for (const phys of ['cs', 'nova']) L.push(P(`spa ${phys} vlačilec s prikolico cv6`, { tid: 'spa', phys, model: 'cisterna', do: 1200 }));
  for (const phys of ['cs', 'nova']) L.push(P(`chapman ${phys} beg pred policijo do prvega dotika cv6`, { tid: 'chapman', phys, police: true, secs: 60, do: 240 }));
  for (const tid of ['spa', 'bathurst']) for (const phys of ['cs', 'nova']) for (const cv of [1, 6])
    L.push(P(`${tid} ${phys} dirka 12 tekmecev do prvega dotika cv${cv}`, { tid, phys, numAI: 12, cv, secs: 40, do: 240 }));
  return L;
}

// (c.cSx, c.cSz pri vlačilcu ne štejeta: vanju sili tudi sedlo prikolice, tlHitch, brez vsakega dotika)
const dotik = (c, d0) => c.hitCar > 0 || c.hitWall > 0 || c.hitDebris > 0 || !!c.xgl || (!c.tl && (!!c.cSx || !!c.cSz)) || !!c.csKc || c.dmg > d0 ||
  !!(c.tl && (c.tl.hitCar > 0 || c.tl.hitWall > 0 || c.tl.xgl || c.tl.csKc || c.tl.dmg > 0));
// en prizor v jedru C. Vrne { koraki, odtis, dotik (korak prvega dotika ali 0), boksi, beg, zrak, sled (zapisi po korakih, če sled) }
function tek(C, S, sled) {
  const orig = Math.random; C.setTest({ cv: S.cv });
  try {
    Math.random = seeded(64);
    const def = C.TRACKS.find(d => d.id === S.tid); if (!def) throw new Error(`prizor »${S.ime}«: proge ${S.tid} ni`);
    const model = C.MODELS.find(m => m.id === S.model); if (!model) throw new Error(`prizor »${S.ime}«: modela ${S.model} ni`);
    const T = new C.Track(def), o = { numAI: S.numAI, playerGrid: 1, laps: 99, playerModel: model, assist: 2, seed: 9, difficulty: 1, damage: 2, phys: S.phys, rain: S.rain };
    if (S.police) o.police = true;
    const r = new C.Race(T, o); r.start();
    const p = r.player, n = Math.round(S.secs / DT), h = crypto.createHash('sha256'), out = { koraki: 0, dotik: 0, boksi: 0, beg: 0, zrak: 0, prik: 0, pot: 0, sled: sled ? [] : null };
    const vsi = () => r.pol && r.pol.cars ? r.cars.concat(r.pol.cars.filter(c => !r.cars.includes(c))) : r.cars;
    const d0 = new Map(vsi().map(c => [c, c.dmg || 0]));
    for (let k = 1; k <= n; k++) {
      const cars = vsi();
      for (const c of cars) { c.hitCar = c.hitWall = c.hitDebris = 0; if (!d0.has(c)) d0.set(c, c.dmg || 0); }
      Math.random = seeded(1000 + k);
      if (S.pit) p.pitWant = true;
      C.aiControl(p, r, DT); r.step(DT);
      if (vsi().some(c => dotik(c, d0.has(c) ? d0.get(c) : c.dmg || 0))) { out.dotik = k; break; }
      const now = vsi(), buf = new Float64Array(now.length * (POLJA.length + PRIKOLICA.length)); let i = 0;
      for (const c of now) { for (const q of POLJA) buf[i++] = +c[q] || 0; for (const q of PRIKOLICA) buf[i++] = c.tl && typeof c.tl === 'object' ? +c.tl[q] || 0 : 0; }
      h.update(Buffer.from(buf.buffer)); if (sled) out.sled.push(buf);
      out.koraki = k; if (p.inPit) out.boksi++; if (p.ck) out.beg++; if (p.tl) out.prik++; if (p.air > 0) out.zrak++;
    }
    out.pot = p.dist; out.odtis = h.digest('hex').slice(0, 16);
    if (out.dotik && (!S.do || out.koraki < S.do)) throw new Error(`prizor »${S.ime}«: dotik v koraku ${out.dotik}${S.do ? ` (najmanj ${S.do} korakov brez dotika)` : ' (prizor mora biti brez dotika)'}`);
    return out;
  } finally { Math.random = orig; C.setTest(null); }
}
// kar določa prizor poleg kode: datoteka proge in model avta (odtis njunih podatkov; premaknjen = stalni odtis ne velja več)
const podatki = (C, S) => crypto.createHash('sha256').update(JSON.stringify([C.TRACKS.find(d => d.id === S.tid), C.MODELS.find(m => m.id === S.model)], (k, v) => typeof v === 'function' ? String(v) : v)).digest('hex').slice(0, 8);

module.exports = { DT, POLJA, PRIKOLICA, stalni, sirsi, tek, podatki };
