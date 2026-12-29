// Kolone v prometu in navade voznikov (js/promet-voznja.js; docs/promet-po-pravilih.md, »Kolone in navade voznikov«): ponekod se za
// počasnejšim vozilom vozi 2–6 drugih, vsak s svojim razmikom, vmes je prosta cesta. Preverja: postavitev ob začetku, promet sam (brez
// dirkačev) brez dotikov in sunkovitih zaviranj, nastajanje kolone, val zaviranja in speljevanje eden za drugim, avtobus na postaji,
// neskončno vožnjo, prehitevanje kolone v dirki, isto seme = isti promet, dirko brez prometa in čas koraka simulacije.
// »Prej« je ista igra brez js/promet-voznja.js: js/core.js vozi brez nje promet po starem.
// Na igri brez kolon (ni datoteke, ni je v index.html ali je jedro ne kliče) test javi FAIL in teče do konca, brez izjeme.
//   node tests/promet-kolone.test.js            (z MERI=1 izpiše še vse izmerjeno)
// @run 60 s
// @run with ^js\/(core|promet-voznja)\.js$
'use strict';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const { coreSource, pageScripts, ROOT } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const srcs = pageScripts(path.join(ROOT, 'index.html')), kJ = srcs.findIndex(s => /(^|\/)core\.js$/.test(s)), kP = srcs.findIndex(s => /(^|\/)promet-voznja\.js$/.test(s));
const nalozi = (src) => new Function('module', 'exports', 'require', src + '\n;return { C: Core, P: typeof PROMET_VOZNJA !== "undefined" ? PROMET_VOZNJA : null };')({ exports: {} }, {}, require);
const zdaj = () => nalozi(coreSource());
const prej = () => nalozi(srcs.slice(0, kJ + 1).filter((s, i) => i !== kP).map(s => fs.readFileSync(path.join(ROOT, s), 'utf8')).join('\n;\n'));

const dirkaNa = (K, T, seed, o) => { Math.random = seeded(3); return new K.Race(T, Object.assign({ numAI: 1, playerGrid: 2, laps: 1, playerModel: K.MODELS[4], assist: 2, phys: 'cs', seed, difficulty: 1, damage: 2, traffic: true }, o)); };
// promet sam: kot da dirkačev in policije na cesti ni
const sam = (r) => { const R0 = Object.create(r); Object.defineProperty(R0, 'cars', { value: [] }); Object.defineProperty(R0, 'pol', { value: null }); r.tf.race = R0; return r.tf; };

// ---------- čas koraka: ta datoteka sama v svojem procesu (»cas zdaj« ali »cas prej«) ----------
if (process.argv[2] === 'cas') {
  const K = (process.argv[3] === 'prej' ? prej() : zdaj()).C, T = new K.Track(K.TRACKS.find(d => d.id === process.argv[4])), r = dirkaNa(K, T, 11); r.start();
  let naj = 1e9;
  const P = r.player; let k = 0;
  for (let b = 0; b < 12; b++) {   // (12 delov po 5 s dirke; najhitrejši del šteje, prva dva sta za ogrevanje)
    const t0 = process.hrtime.bigint();
    for (let i = 0; i < 600; i++) { Math.random = seeded(5000 + (++k)); K.aiControl(P, r, DT); r.step(DT); if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P); }
    const us = Number(process.hrtime.bigint() - t0) / 600e3; if (b > 1 && us < naj) naj = us;
  }
  console.log(naj.toFixed(2)); process.exit(0);
}

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const MERI = !!process.env.MERI, meri = (...a) => { if (MERI) console.log('       ', ...a); };
const zac = Date.now(), ura = (ime) => meri(`(${ime}: ${((Date.now() - zac) / 1000).toFixed(1)} s)`);
const odst = (x) => Math.round(100 * x) + ' %', sred = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, med = (a) => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : 0;

const Z = zdaj(), S = prej(), C = Z.C, P = Z.P;   // (P: null, če stran datoteke ne naloži)
const DAT = path.join(ROOT, 'js/promet-voznja.js'), koda = fs.existsSync(DAT) ? fs.readFileSync(DAT, 'utf8') : '';
const proge = new Map(), proga = (K, id) => { const k = (K === C ? 'z' : 'p') + id; if (!proge.has(k)) proge.set(k, new K.Track(K.TRACKS.find(d => d.id === id))); return proge.get(k); };
const dirka = (K, id, seed, o) => dirkaNa(K, proga(K, id), seed, o);
const avto = (v) => !v.off && v.st === 0 && v.kind !== 4 && !v.hid;
// vozila ene smeri po vrsti, vsako s tistim pred seboj (f), razmikom do njega (g, m) in časom do njega (h, s); v koloni = manj kot 3 s za drugim
function vrsta(tf, dir) {
  const M = tf.veh.filter(v => v.dir === dir && avto(v)).sort((a, b) => (a.s - b.s) * dir);
  return M.map((v, i) => {
    let f = null; for (let j = i + 1; j < M.length && !f; j++) if (!tf.ow || Math.abs(M[j].d - v.d) < (M[j].wid + v.wid) / 2 + 0.2) f = M[j];
    const g = f ? (f.s - v.s) * dir - (f.len + v.len) / 2 : 1e9; return { v, f, g, h: g / Math.max(2, v.v) };
  });
}
const vKoloni = (tf) => { let k = 0, m = 0; for (const dir of [1, -1]) for (const x of vrsta(tf, dir)) { m++; if (x.h < 3) k++; } return m ? k / m : 0; };
// vozila, ki se dotikajo (prekrita vzdolž in počez), tudi kolesarji z vozili
function dotiki(tf) {
  const M = tf.veh.filter(v => !v.off && !v.hid).sort((a, b) => a.s - b.s); let q = 0;
  for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length && M[j].s - M[i].s < 17; j++) {
    const a = M[i], b = M[j]; if (a.kind === 4 && b.kind === 4) continue;
    if (b.s - a.s < (a.len + b.len) / 2 && Math.abs(a.d - b.d) < (a.wid + b.wid) / 2) q++;
  }
  return q;
}
const KRATKE = ['vaoala', 'sacalobra', 'kotor', 'isuna', 'ella', 'luanda'], SEMENA = [11, 23, 37, 67, 88, 102];

// ---------- 0. datoteka ----------
check('stran naloži js/promet-voznja.js pred js/core.js', kP >= 0 && kP < kJ && !!P, `${kP} / ${kJ}`);
check('stran brez nje dela naprej (promet kot prej)', !S.P && dirka(S.C, 'vaoala', 11).tf.veh.length > 0);
check('v njej ni naključja mimo semena dirke (Math.random)', !!koda && !/Math\s*\.\s*random/.test(koda), koda ? '' : 'datoteke ni');

// ---------- 1. postavitev ob začetku ----------
{
  const A = { ista: [], delez: [], velik: {}, izven: [], vod: [], razm: [], enaki: [], sami: [], prvo: [], pre: [], bliz: [], tesno: [], lukn: [0, 0], cesta: [0, 0], brezK: [], prvaK: [], kol: 0, tov: 0, koles: 0, medK: [] };
  for (const id of KRATKE) {
    const D = [];
    for (const seed of SEMENA) {
      const r = dirka(C, id, seed), tf = r.tf, r0 = dirka(S.C, id, seed), t0 = r0.tf, T = proga(C, id), kje = id + ' ' + seed;
      const tip = (q) => q.veh.map(v => v.kind + ':' + v.p + ':' + v.dir).sort().join(' '); if (tip(tf) !== tip(t0)) A.ista.push(kje);
      D.push(vKoloni(tf)); if (dotiki(tf)) A.pre.push(kje);
      // vozila in kolesarji iste smeri (PV.umakni): nobeno ob kolesarju ali manj kot 5 m od njega, nobenemu za njim ni treba zavreti močneje kot 2,5 m/s2
      for (const k of tf.veh) if (k.kind === 4) { A.koles++; for (const v of tf.veh) if (v.kind !== 4 && v.dir === k.dir) {
        const g = (k.s - v.s) * v.dir, x = (k.len + v.len) / 2, dv = v.v - k.v; if (Math.abs(g) < x + 4.9 || (g > 0 && dv > 0 && dv * dv / (2 * (g - x - 1)) > 2.5)) A.medK.push(kje);
      } }
      const K = new Map(); for (const v of tf.veh) if (v.kol) { if (!K.has(v.kol)) K.set(v.kol, []); K.get(v.kol).push(v); }
      for (const [prvi, k] of K) {
        A.kol++; if (prvi.kind === 2) A.tov++; A.velik[k.length] = (A.velik[k.length] || 0) + 1; if (k.length < 3 || k.length > 7) A.izven.push(kje + ' ' + k.length);
        k.sort((a, b) => (b.s - a.s) * prvi.dir); if (k[0] !== prvi || k.some(v => v !== prvi && v.v0 < prvi.v0)) A.vod.push(kje);
      }
      for (const dir of [1, -1]) {
        const V = vrsta(tf, dir), H = []; let sam1 = 0;
        V.forEach((x, i) => {
          if (x.f && x.v.kol && x.v.kol === x.f.kol) { A.razm.push(x.h); H.push(x.h); }
          else if (!(x.h < 3) && !V.some(y => y.f === x.v && y.h < 3)) sam1++;
          const dv = x.f ? x.v.v - x.f.v : 0; if (dv > 0 && dv * dv / (2 * Math.max(0.3, x.g - 1)) > 2.5) A.tesno.push(kje);
        });
        if (V.length >= 6 && !sam1) A.sami.push(kje + ' ' + dir);
        if (H.length > 1 && Math.max(...H) - Math.min(...H) < 0.05) A.enaki.push(kje);
        // luknje: koliko ceste je v razmikih nad 250 m (toliko potrebuje dirkač, da mimo kolone štirih pride pred nasprotnim vozilom)
        [V, vrsta(t0, dir)].forEach((W, q) => { for (const x of W) if (x.f) { A.cesta[q] += x.g; if (x.g > 250) A.lukn[q] += x.g; } });
      }
      for (const v of tf.veh) if (v.dir > 0 && v.kind !== 4) A.prvo.push(v.s - v.len / 2 - T.startS);
      // dirkač kolono dohiti kmalu: med prvima dvema enotama (kolona ali posamezno vozilo) v smeri dirke je vsaj ena kolona
      const E = [...new Set(tf.veh.filter(v => v.dir > 0 && v.kind !== 4).sort((a, b) => a.s - b.s).map(v => v.kol || v))].slice(0, 2); if (!E.some(v => v.kol)) A.brezK.push(kje);
      if (id === 'vaoala') A.prvaK.push(Math.min(...tf.veh.filter(v => v.kol && v.dir > 0).map(v => v.s - T.startS)));
    }
    A.delez.push([id, sred(D), Math.min(...D)]);
  }
  meri('delež v koloni ob začetku', A.delez.map(x => `${x[0]} ${odst(x[1])} (najm. ${odst(x[2])})`).join(', ')); meri('velikosti', JSON.stringify(A.velik), 'razmiki s', Math.min(...A.razm).toFixed(2), med(A.razm).toFixed(2), Math.max(...A.razm).toFixed(2));
  meri('prvo vozilo m', Math.min(...A.prvo).toFixed(0), 'prva kolona vaoala m', A.prvaK.map(x => x.toFixed(0)).join(' '), 'luknje', A.lukn.map((x, q) => odst(x / A.cesta[q])).join(' / '), 'tovorno vodi', A.tov + '/' + A.kol, 'brez posameznih', A.sami.join(', '), 'enaki', A.enaki.join(', '));
  check('vozil je toliko in takih kot prej, v isti smeri', !A.ista.length, A.ista.join(', ') || `${KRATKE.length} prog × ${SEMENA.length} semen`);
  check('ob začetku so kolone že oblikovane, a ne povsod', A.delez.every(x => x[1] > 0.25 && x[1] < 0.6 && x[2] > 0.1), A.delez.map(x => `${x[0]} ${odst(x[1])}`).join(', '));
  check('za počasnejšim se vozi 2–6 vozil, različno veliko', !A.izven.length && Object.keys(A.velik).length >= 4, A.izven.join(', ') || JSON.stringify(A.velik));
  check('kolono vodi počasnejše vozilo, okoli polovice kolon tovornjak ali avtobus', !A.vod.length && A.tov > 0.4 * A.kol, A.vod.join(', ') || `${A.tov} od ${A.kol}`);
  // (daljši od 3 s je razmik samo, kadar je vozilo v ovinku počasnejše od tistega pred seboj ali je vmes kolesar)
  const razm = A.razm.sort((a, b) => a - b), kv = (p) => razm.length ? razm[Math.floor(p * razm.length)] : NaN;
  check('razmiki v koloni so večinoma 1–2,5 s, noben pod 0,8 s, v isti koloni različni', razm[0] > 0.8 && kv(0.5) > 1.4 && kv(0.5) < 2.3 && kv(0.1) > 1 && kv(0.85) < 2.6 && kv(0.95) < 4 && !A.enaki.length, [0, 0.1, 0.5, 0.85, 0.95].map(p => kv(p).toFixed(2)).join(' / ') + ' s (najmanjši / 10 % / srednji / 85 % / 95 %)');
  check('vmes so tudi posamezna vozila', A.sami.length <= 0.15 * 2 * KRATKE.length * SEMENA.length, `${A.sami.length} smeri brez njih`);
  check('med kolonami je več dolgih lukenj (nad 250 m) kot prej', A.lukn[0] / A.cesta[0] > A.lukn[1] / A.cesta[1], A.lukn.map((x, q) => odst(x / A.cesta[q])).join(' / ') + ' ceste zdaj / prej');
  check('na štartu ni vozil: prvo v smeri dirke je vsaj 180 m za črto', Math.min(...A.prvo) > 180, `${Math.min(...A.prvo).toFixed(0)} m`);
  check('nobeno vozilo ni postavljeno v drugo in nobenemu ni treba takoj močno zavreti', !A.pre.length && !A.tesno.length, A.pre.concat(A.tesno).join(', '));
  check('nobeno vozilo ne začne med kolesarji ali tik za njimi (umakni)', A.koles > 0 && !A.medK.length, A.medK.length ? `${A.medK.length}-krat: ${[...new Set(A.medK)].join(', ')}` : `${A.koles} kolesarjev`);
  check('dirkač kolono dohiti kmalu: med prvima dvema enotama v smeri dirke je kolona', !A.brezK.length, A.brezK.join(', ') || 'vaoala: zadnje vozilo prve kolone ' + A.prvaK.map(x => x.toFixed(0)).join(', ') + ' m za črto');
  ura('postavitev');
}

// ---------- 2. promet sam: dolžina ene vožnje ----------
{
  const O = [];
  for (const [id, semena, cas] of [['vaoala', [11, 23, 37, 67], 90], ['sacalobra', [11, 23], 120], ['kotor', [11, 23], 120], ['isuna', [11, 23], 120], ['luanda', [11, 23], 120], ['ella', [9, 13], 240]]) {
    const o = { id, dot: 0, amin: 0, stoji: 0, kol: [], vel: 0, vsi: 0, v: [], kje: '' };
    for (const seed of semena) {
      const tf = sam(dirka(C, id, seed)), st = new Map(); let k = 0;
      for (let t = 0; t < cas; t += DT) {
        tf.step(DT); k++;
        for (const v of tf.veh) { if (!avto(v)) continue; if (v.acc < o.amin) { o.amin = v.acc; o.kje = `${id} ${seed} ${t.toFixed(1)} s`; } if (v.v < 0.05) { const x = (st.get(v) || 0) + DT; st.set(v, x); if (x > o.stoji) o.stoji = x; } else if (st.get(v)) st.set(v, 0); }
        if (k % 6) continue; o.dot += dotiki(tf);
        if (k % 60) continue; o.kol.push(vKoloni(tf)); for (const v of tf.veh) if (avto(v)) o.v.push(v.v * 3.6);
        for (const dir of [1, -1]) { let x = 1; for (const y of vrsta(tf, dir)) { o.vsi++; if (y.h < 3) x++; else x = 1; if (x > 7) o.vel++; } }
      }
    }
    O.push(o); meri(id, 'dotiki', o.dot, 'zaviranje', o.amin.toFixed(2), 'stoji', o.stoji.toFixed(1), 'v koloni', odst(sred(o.kol)), 'km/h', sred(o.v).toFixed(1), 'nad 7', odst(o.vel / o.vsi));
  }
  check('promet sam: nobeno vozilo se ne dotakne drugega', O.every(o => !o.dot), O.map(o => `${o.id} ${o.dot}`).join(', '));
  check('promet sam: nihče ne zavira močneje kot 4 m/s²', O.every(o => o.amin > -4), O.map(o => `${o.id} ${o.amin.toFixed(1)}`).join(', '));
  check('promet sam: kolone so ves čas na cesti, a ne povsod', O.every(o => sred(o.kol) > 0.25 && sred(o.kol) < 0.7), O.map(o => `${o.id} ${odst(sred(o.kol))}`).join(', '));
  check('promet sam: kolona ne raste čez sedem vozil (razen za trenutek)', O.every(o => o.vel < 0.06 * o.vsi), O.map(o => `${o.id} ${odst(o.vel / o.vsi)}`).join(', '));
  check('promet sam: nihče ne obstane na cesti (na postaji do 30 s, tudi na dvojni)', O.every(o => o.stoji < 30), O.map(o => `${o.id} ${o.stoji.toFixed(1)} s`).join(', '));
  ura('promet sam');
}

// ---------- 3. nastajanje kolone, 4. val zaviranja in speljevanje ----------
{
  const LUC = [], SEL = [], MIR = [], MOC = [], IDX = []; let nast = 0, vseh = 0, naj = 0, dot = 0, luci = 0, prvi = 0;
  for (const seed of [11, 23, 37, 67, 88, 102]) {
    const tf = sam(dirka(C, 'isuna', seed)), T = proga(C, 'isuna'); tf.veh.length = 0;   // (sami na cesti: počasen tovornjak, za njim štirje hitrejši avti, vsak dlje)
    const s0 = T.startS + 420, L = tf._veh(1, 2, s0, 6); L.v0 = 8.5; const K = [L];
    for (let i = 1; i < 5; i++) { const v = tf._veh(1, 0, s0 - 75 * i, 0); v.v0 = 14 + i * 0.5; K.push(v); }
    const na = K.map((v, i) => i ? (K[i - 1].s - v.s) / v.v : 0);
    for (let t = 0; t < 75; t += DT) { tf.step(DT); if (dotiki(tf)) dot++; for (const v of K) naj = Math.min(naj, v.acc); }
    for (let i = 1; i < 5; i++) { vseh++; const g = K[i - 1].s - K[i].s - (K[i - 1].len + K[i].len) / 2; if (g / Math.max(2, K[i].v) < 3 && na[i] > 4) nast++; }
    // prvi ustavi z 2,5 m/s2, stoji 14 s in spelje; vsi za njim vozijo sami
    let v = L.v, t = 0, ts = null; const M = K.map(x => ({ x, luc: null, sel: null, stal: false, a: 0, g: 0 }));
    for (; t < 45; t += DT) {
      if (ts === null) { v = Math.max(0, v - 2.5 * DT); if (v === 0) ts = t; } else if (t > ts + 14) v = Math.min(9, v + 1.2 * DT);
      tf.step(DT); if (dotiki(tf)) dot++; L.v = v; L.acc = ts === null ? -2.5 : t > ts + 14 ? 1.2 : 0;
      M.forEach((m, i) => {
        if (m.luc === null && (i ? m.x.brake : true)) m.luc = t; if (ts === null || t < ts + 12) m.a = Math.min(m.a, m.x.acc);
        if (m.x.v < 0.05 && ts !== null && t < ts + 14) { m.stal = true; if (i) m.g = M[i - 1].x.s - m.x.s - (M[i - 1].x.len + m.x.len) / 2; }
        if (m.stal && m.sel === null && ts !== null && t >= ts + 14 && m.x.v > 0.3) m.sel = t;
      });
    }
    for (let i = 1; i < 5; i++) { const m = M[i], q = M[i - 1]; if (m.luc !== null) luci++; if (!m.stal || m.sel === null || q.sel === null) continue; prvi++; LUC.push(m.luc - q.luc); SEL.push(m.sel - q.sel); MIR.push(m.g); MOC.push(-m.a / 2.5); }
  }
  meri('nastanek', nast + '/' + vseh, 'zaviranje', naj.toFixed(2), 'luč', LUC.map(x => x.toFixed(1)).join(' ')); meri('speljali', SEL.map(x => x.toFixed(1)).join(' ')); meri('na mestu m', MIR.map(x => x.toFixed(1)).join(' ')); meri('moč', MOC.map(x => x.toFixed(2)).join(' '));
  check('hitrejši dohitijo počasnejšega in ostanejo za njim: kolona nastane sama', nast >= 0.9 * vseh && naj > -4, `${nast} od ${vseh}, najmočnejše zaviranje ${naj.toFixed(1)} m/s²`);
  check('ko prvi ustavi, gre zaviranje z zavornimi lučmi od vozila do vozila nazaj', luci === vseh && prvi >= 0.8 * vseh && med(LUC) > 0.3 && med(LUC) < 3 && LUC.filter(x => x > 0).length > 0.9 * LUC.length, `vsako naslednje ${med(LUC).toFixed(1)} s pozneje`);
  check('zaviranje proti repu kolone ne narašča v sunke', med(MOC) < 1.1 && Math.max(...MOC) < 1.6, `srednje ${med(MOC).toFixed(2)}, največje ${Math.max(...MOC).toFixed(2)} × prvi`);
  check('ustavljeni stojijo 1–5 m narazen', Math.min(...MIR) > 0.9 && Math.max(...MIR) < 5, `${Math.min(...MIR).toFixed(1)}–${Math.max(...MIR).toFixed(1)} m`);
  check('speljejo eden za drugim, ne hkrati', Math.min(...SEL) > 0.4 && med(SEL) > 0.9 && med(SEL) < 2.2, `vsak ${med(SEL).toFixed(1)} s za prejšnjim (${Math.min(...SEL).toFixed(1)}–${Math.max(...SEL).toFixed(1)} s)`);
  check('pri nastajanju, ustavljanju in speljevanju ni dotika', dot === 0);
  ura('val');
}

// ---------- 4b. odziv pri speljevanju (sp) ----------
// V koloni se prostor odpira počasneje od odziva, zato ga razmiki pri speljevanju zgoraj ne pokažejo. Tu ovira pred stoječim vozilom izgine
// naenkrat: voznik začne pospeševati šele po svojem odzivu 0,2–0,7 s (brez njega v istem koraku).
{
  const OD = []; let raz = 0, stal = 0;
  for (const seed of SEMENA) {
    const tf = sam(dirka(C, 'isuna', seed)), T = proga(C, 'isuna'); tf.veh.length = 0;
    const L = tf._veh(1, 2, T.startS + 420, 6), v = tf._veh(1, 0, L.s - 30, 0); L.v0 = 8.5; v.v0 = 14;
    for (let t = 0; t < 25; t += DT) { L.v = 0; L.acc = 0; tf.step(DT); }
    if (v.v < 0.05) stal++;
    tf.veh.splice(tf.veh.indexOf(L), 1); let t = 0; while (t < 3 && !(v.acc > 0)) { tf.step(DT); t += DT; }
    OD.push(t); raz = Math.max(raz, v.vo ? Math.abs(t - v.vo.sp) : 1e9);
  }
  meri('odziv s', OD.map(x => x.toFixed(2)).join(' '), 'razlika od sp', raz.toFixed(3));
  check('ko se cesta pred stoječim odpre, spelje šele po svojem odzivu 0,2–0,7 s (sp), vsak drugače', stal === SEMENA.length && Math.min(...OD) > 0.15 && Math.max(...OD) < 0.75 && Math.max(...OD) - Math.min(...OD) > 0.05 && raz < 0.03, OD.map(x => x.toFixed(2)).join(' / ') + ' s');
  ura('odziv');
}

// ---------- 5. avtobus na postaji ----------
{
  const bus = { s: 500, dir: 1, len: 11.8, v: 0 }, za = (g, v) => ({ s: 500 - (11.8 + 4.3) / 2 - g, dir: 1, len: 4.3, v });
  check('avtobus spelje s postaje, ko za njim nihče ne pride blizu', !!P && P.prost(bus, [bus], 0) && P.prost(bus, [za(60, 10), bus], 1) && !P.prost(bus, [za(12, 10), bus], 1) && !P.prost(bus, [za(1, 6), bus], 1) && P.prost(bus, [za(4, 0), bus], 1));
}

// ---------- 6. isto seme = isti promet ----------
{
  const odtis = (r, cas) => { let h = 0; for (let t = 0; t < cas; t += DT) r.step(DT); for (const v of r.tf.veh) for (const x of [v.s, v.d, v.v, v.acc, v.brake ? 1 : 0, v.st]) h = (h * 31 + Math.round(x * 1e9) % 1e9) % 1e12; return h; };
  const vozi = (seed) => { const r = dirka(C, 'vaoala', seed); r.start(); Math.random = seeded(77); return odtis(r, 40); }, a = vozi(11);
  check('isto seme: po 40 s dirke je promet do zadnje decimalke enak', a === vozi(11), String(a)); check('drugo seme: drug promet', a !== vozi(12));
  const T = proga(C, 'vaoala'), tel = (me, it) => new C.Race(T, { numAI: 0, playerGrid: me === 'h' ? 1 : 2, laps: 1, phys: 'cs', playerModel: C.MODELS[0], netTf: true, seed: 4711, remote: [{ id: it, model: C.MODELS[2], color: 0x1c5fd6, num: 5, name: it, grid: it === 'h' ? 1 : 2 }] });
  const red = (r) => r.tf.veh.map(v => [v.kind, v.dir, v.s, v.v0, v.kol ? v.kol.id : 0, v.vo ? v.vo.T : 0].join(':')).join(' ');
  Math.random = seeded(3); const h = tel('h', 'g'); Math.random = seeded(8); const g = tel('g', 'h');
  check('prek spleta: oba telefona imata iz istega semena iste kolone in voznike', red(h) === red(g) && h.tf.veh.some(v => v.kol), `${h.tf.veh.length} vozil`);
  // brez kolon in navad: opts.promet === false (testi policije in vleke, katerih semena so izbrana na tak promet) in zamrznjene testne proge (test: true)
  const stari = (K, id, o) => { const r = dirka(K, id, 11, o); r.start(); Math.random = seeded(77); return [odtis(r, 15), r.tf.veh.filter(v => v.vo || v.kol).length].join(' / '); };
  const brez = [['vaoala', { promet: false }]].concat(C.TRACKS.filter(d => d.test && d.traffic).slice(0, 2).map(d => [d.id, {}]));
  const razl = brez.filter(([id, o]) => { const a = stari(C, id, o); return a !== stari(S.C, id, o) || !/ 0$/.test(a); }).map(([id]) => id);
  check('s promet: false in na zamrznjenih testnih progah je promet do zadnje decimalke kot prej', !razl.length, razl.join(', ') || brez.map(([id]) => id).join(', '));
}

// ---------- 7. dirka brez prometa, 9. ena oblika objekta ----------
{
  const stare = {}; for (const k of Object.keys(P || {})) if (typeof P[k] === 'function') { stare[k] = P[k]; P[k] = () => { throw new Error('klic ' + k); }; }
  let e = '', tf = null; try { const r = dirka(C, 'vaoala', 11, { traffic: false }); tf = r.tf; r.start(); for (let i = 0; i < 600; i++) r.step(DT); } catch (x) { e = x.message; }
  if (P) Object.assign(P, stare);
  check('dirka brez prometa ne pokliče ničesar iz datoteke', !!P && !e && !tf, e);
  const tf2 = sam(dirka(C, 'kotor', 11)); for (let t = 0; t < 10; t += DT) tf2.step(DT);
  const obl = new Set(tf2.veh.map(v => Object.keys(v).join())), obV = new Set(tf2.veh.filter(v => v.vo).map(v => Object.keys(v.vo).join()));
  check('vsa vozila imajo ista polja v istem vrstnem redu (sicer je korak 2–3× počasnejši)', obl.size === 1 && obV.size === 1, `${obl.size} / ${obV.size}`);
  ura('seme');
}

// ---------- 8. dirka: igralec lahko prehiti kolono ----------
{
  const pelji = (K, id, seed) => {
    const r = dirka(K, id, seed), Q = r.player, tf = r.tf; r.start(); let t = 0, k = 0, dot = 0, resi = 0; const pred = new Set(), mimo = new Set();
    while (t < 400 && !Q.finished) {
      Math.random = seeded(5000 + (++k)); K.aiControl(Q, r, DT); r.step(DT); t += DT; if (Q.stuckT > 3 || Q.wrongT > 3) { r.rescue(Q); resi++; }
      if (k % 12) continue; dot += dotiki({ veh: tf.veh.filter(v => v.st === 0 && v.kind !== 4) }) ? 1 : 0;
      for (const v of tf.veh) if (v.dir > 0 && avto(v)) { const x = v.s - Q.q.s; if (x > 5 && x < 80) pred.add(v.id); else if (x < -5 && x > -80 && pred.has(v.id)) mimo.add(v.id); }
    }
    return { cas: Q.finished ? t : 1e9, dot, resi, mimo: mimo.size, kol: [...mimo].filter(i => tf.veh.some(v => v.id === i && v.kol)).length, trki: tf.log ? tf.log.filter(e => e.k === 'crash').length : 0 };
  };
  const O = []; for (const [id, seed] of [['vaoala', 11], ['vaoala', 23], ['sacalobra', 11], ['luanda', 11]]) O.push([id, pelji(C, id, seed), pelji(S.C, id, seed)]);
  for (const [id, a, b] of O) meri(id, JSON.stringify(a), JSON.stringify(b));
  check('dirka: igralec prevozi progo tudi s kolonami, brez reševanja', O.every(([, a]) => a.cas < 1e9 && a.resi === 0), O.map(([id, a]) => `${id} ${a.cas.toFixed(0)} s`).join(', '));
  check('dirka: prehiti cele kolone', O.every(([, a]) => a.mimo > 0) && O.reduce((x, [, a]) => x + a.kol, 0) >= 8, O.map(([id, a]) => `${id} ${a.mimo} (iz kolon ${a.kol})`).join(', '));
  check('dirka: za to ne porabi bistveno več časa kot prej', O.reduce((x, [, a]) => x + a.cas, 0) < 1.12 * O.reduce((x, [, , b]) => x + b.cas, 0), O.map(([, a, b]) => `${a.cas.toFixed(0)}/${b.cas.toFixed(0)}`).join(', ') + ' s zdaj/prej');
  check('dirka: vozila v prometu se tudi ob dirkačih ne dotaknejo med seboj', O.every(([, a]) => !a.dot));
  ura('dirka');
}

// ---------- 10. neskončna vožnja ----------
{
  const okno = (K) => {
    const o = { kol: [], n: [], dot: 0 };
    for (const seed of [3, 5]) {
      const r = new K.Race(proga(K, 'balea'), { numAI: 0, playerGrid: 1, laps: 999, phys: 'cs', seed, playerModel: K.MODELS[4], assist: 2, endless: true, flying: 3, fuel: false, difficulty: 1 });
      const Q = r.player, E = r.en, tf = r.tf, st = E.step.bind(E); E.step = (dt) => { Q.hitWall = 0; if (E.clock < 10) E.clock = 10; st(dt); }; Math.random = seeded(11); r.start();   // (avtopilot brez stikov: samo promet v oknu okoli njega)
      for (let k = 1; k <= 60 / DT && !E.over; k++) {
        for (const v of tf.veh) v.nc = 1e9; K.aiControl(Q, r, DT); r.step(DT); for (const c of r.cars) { c.hitWall = 0; c.hitCar = 0; } if (Q.stuckT > 3) r.rescue(Q);
        if (k % 60) continue; o.kol.push(vKoloni(tf)); o.n.push(tf.win.n[0]); o.dot += dotiki(tf);
      }
    }
    return o;
  };
  const a = okno(C), b = okno(S.C); meri('balea', odst(sred(a.kol)), odst(sred(b.kol)), 'vozil', sred(a.n).toFixed(1), sred(b.n).toFixed(1), 'dotiki', a.dot, b.dot);
  check('neskončna vožnja: tudi v oknu okoli igralca so kolone', sred(a.kol) > 0.2 && sred(a.kol) > sred(b.kol) + 0.1, `${odst(sred(a.kol))} vozil v koloni, prej ${odst(sred(b.kol))}`);
  check('neskončna vožnja: vozil v oknu je toliko kot prej, brez dotikov', Math.abs(sred(a.n) / sred(b.n) - 1) < 0.1 && !a.dot, `${sred(a.n).toFixed(1)} / ${sred(b.n).toFixed(1)}`);
  ura('neskončna');
}

// ---------- 11. čas koraka ----------
{
  const cas = (kaj, id) => +spawnSync(process.execPath, [__filename, 'cas', kaj, id], { encoding: 'utf8' }).stdout;
  const a = [], b = []; let q = 9;   // (vsaka meritev v svojem procesu, izmenoma; najhitrejša šteje; do štirikrat, ker je na zasedenem računalniku čas raztresen)
  for (let k = 0; k < 4 && !(k > 0 && q <= 1.05); k++) { a.push(cas('zdaj', 'kotor')); b.push(cas('prej', 'kotor')); q = Math.min(...a) / Math.min(...b); }
  check('korak dirke s prometom ni počasnejši kot prej (do 5 %)', q <= 1.05, `${Math.min(...a).toFixed(0)} µs zdaj, ${Math.min(...b).toFixed(0)} µs prej (${q.toFixed(2)} ×)`);
  ura('čas');
}

console.log(bad ? `\n${bad} od ${n} preverjanj ni v redu` : `\nOK: vseh ${n} preverjanj v redu`);
process.exit(bad ? 1 : 0);
