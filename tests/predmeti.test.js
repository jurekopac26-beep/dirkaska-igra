// Predmeti ob progi (P11): kar je v resnici lahko, se razbije; kar je težko, ustavi avto. Skupna tabela js/trki/predmeti.js, jedro
// (PROPK, propCarHit, wallCollide, Race.setProps): miza se pod lomV odrine in nad njo razpade; žar, jeklen koš in lesen steber so pod trdV
// trdni, nad njo se sprostijo; debelo deblo ('trdno') ustavi avto pri vsaki hitrosti. Stari predmeti (stožec, znak) ostanejo kot prej.
//   node tests/predmeti.test.js
// @run 5 s
// @run with ^js/(core\.js|trki/predmeti\.js|world\.js)$|^(index|garaza)\.html$
'use strict';
const fs = require('fs'), path = require('path');
const { coreSource, pageScripts, ROOT } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const nalozi = (src) => new Function('module', 'exports', 'require', src + '\n;return { C: Core, S: typeof TRKI_PREDMETI !== "undefined" ? TRKI_PREDMETI : null };')({ exports: {} }, {}, require);
const { C, S } = nalozi(coreSource());
const brez = (() => { const srcs = pageScripts(path.join(ROOT, 'index.html')), k = srcs.findIndex(s => /(^|\/)core\.js$/.test(s));
  return nalozi(srcs.slice(0, k + 1).filter(s => !/(^|\/)trki\/predmeti\.js$/.test(s)).map(s => fs.readFileSync(path.join(ROOT, s), 'utf8')).join('\n;\n')); })();

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? '  ' + detail : ''}`); };
const orig = Math.random;

// ---- modul in tabela
check('modul je naložen pred jedrom (index.html, garaza.html)', !!S && typeof S.vrste === 'function' && typeof S.drzi === 'function' && ['index.html', 'garaza.html'].every(f => pageScripts(path.join(ROOT, f)).some(s => /trki\/predmeti\.js$/.test(s))));
check('stran brez js/trki/predmeti.js: jedro se naloži (varovalka typeof)', !!brez.C && brez.S === null);
{ const T = S.TABELA, ids = T.map(r => r.id), RAZ = ['popusti', 'pogojno', 'trdno', 'P12'], PRI = ['prosto', 'zabito', 'vijaki', 'beton', 'temelj', 'korenine'];
  check('tabela: vsaka vrstica ima id, ime, maso, pritrditev, razred in izid; id enkrat', T.length >= 20 && new Set(ids).size === ids.length && T.every(r => r.id && r.ime && r.masa > 0 && PRI.includes(r.pritrditev) && RAZ.includes(r.razred) && r.izid));
  check('ločnica: prosto do 300 kg popusti, nad tem trdno', S.razred(80, 'prosto') === 'popusti' && S.razred(300, 'prosto') === 'popusti' && S.razred(301, 'prosto') === 'trdno' && S.razred(2000, 'prosto') === 'trdno');
  check('ločnica: les do 10 cm popusti, 10–20 cm pogojno, nad 20 cm trdno', S.razred(20, 'zabito', 0.10, 'les') === 'popusti' && S.razred(49, 'vijaki', 0.20, 'les') === 'pogojno' && S.razred(90, 'vijaki', 0.25, 'les') === 'trdno');
  check('ločnica: jeklena cev do 60 mm popusti, do 115 mm pogojno, nad tem trdno', S.razred(14, 'zabito', 0.06, 'jeklo') === 'popusti' && S.razred(40, 'beton', 0.09, 'jeklo') === 'pogojno' && S.razred(300, 'beton', 0.14, 'jeklo') === 'trdno');
  check('ločnica: deblo do 10 cm popusti, debelejše trdno; zid in hiša trdno', S.razred(60, 'korenine', 0.10, 'deblo') === 'popusti' && S.razred(400, 'korenine', 0.25, 'deblo') === 'trdno' && S.razred(5000, 'temelj') === 'trdno' && S.razred(50000, 'temelj') === 'trdno');
  const vrst = (id) => T.find(r => r.id === id), hisa = vrst('hisa');
  check('hiša ostane na mestu (odločitev uporabnika), drevo nad 10 cm, skala in zid so trdni', hisa.razred === 'trdno' && ['drevo', 'skala', 'zid', 'steber_jeklo'].every(id => vrst(id).razred === 'trdno'));
  check('majhno drevo, tabla, plakat, miza, klop, stožec, količek, zapora popustijo', ['drevesce', 'tabla', 'miza', 'klop', 'stozec', 'kolicek', 'zapora', 'znak'].every(id => vrst(id).razred === 'popusti'));
}

// ---- jedro: vrste iz tabele so v PROPK, mase kot v tabeli
const def = C.TRACKS.find(d => d.id === 'pikes'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 }, o);
const M0 = 420;   // (m po startu: raven del ceste, predmet stoji na sredini ceste pred avtom)
const dirka = (v, o) => { Math.random = seeded(3); const r = new C.Race(T, opts(o)), P = r.player; r.start();
  const i = T.idx(T.startS + M0), h = T.hd[i]; P.place(T.px[i], T.pz[i], h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
  return { r, P, i, h, x: P.x + Math.cos(h) * 9, z: P.z + Math.sin(h) * 9 }; };
// vožnja brez predmeta: višina ceste na mestu predmeta in hitrost na koncu (mera)
const vozi = (v, kind, o, cas) => { const D = dirka(v, o), { r, P } = D; let y = 0, near = 1e9, hit = 0, vmin = 1e9; const koraki = Math.ceil((cas || Math.max(1.6, 16 / v)) / DT);
  if (kind) { const tla = () => kind.y, F = () => 0; F.tla = tla; r.setProps(kind.kind === 'trdno' ? [{ kind: 'trdno', x: D.x, z: D.z, r: kind.r }] : [{ kind: kind.kind, x: D.x - Math.sin(D.h) * (kind.lat || 0), y: kind.y, z: D.z + Math.cos(D.h) * (kind.lat || 0), yaw: D.h + (kind.yaw || 0), prosto: kind.prosto !== false, i: D.i, kos: kind.kos }], F); }
  const b = kind && r.props[0], x0 = b ? b.x : 0, z0 = b ? b.z : 0;
  for (let k = 0; k < koraki; k++) { Math.random = seeded(100 + k); P.inThr = 0; P.inBrk = 0; P.inSteer = 0; P.hitWall = 0; r.step(DT); const d = Math.hypot(P.x - D.x, P.z - D.z); if (d < near) { near = d; y = P.y; } if (P.hitWall > hit) hit = P.hitWall; vmin = Math.min(vmin, Math.hypot(P.vx, P.vz)); }
  Math.random = orig;
  return { y, v: Math.hypot(P.vx, P.vz), vmin, hit, dmg: P.dmgTotal != null ? P.dmgTotal : P.damage || 0, b, away: b ? Math.hypot(b.x - x0, b.z - z0) : 0, r, P, mimo: (P.x - D.x) * Math.cos(D.h) + (P.z - D.z) * Math.sin(D.h) }; };
C.setTest({ cv: 6 });
const prazno = {}; for (const v of [3, 5, 6, 12, 20]) prazno[v] = vozi(v, null);
const Y = prazno[5].y;
{ const K = {}; for (const r of S.TABELA) if (r.vrsta && r.vrsta !== 'trdno') { const b = vozi(3, { kind: r.vrsta, y: Y, prosto: false }).b; K[r.id] = b ? b.K : null; }
  const manjka = Object.keys(K).filter(id => !K[id]);
  check('vsaka vrsta iz tabele je v jedru (PROPK)', !manjka.length, manjka.join(', '));
  const nove = ['miza', 'zar', 'kos_medved', 'steber_les'].filter(id => !K[id] || K[id].m !== S.TABELA.find(r => r.id === id).masa);
  check('nove vrste: masa v jedru je masa iz tabele', !nove.length, nove.join(', '));
  check('pogojne vrste imajo trdV in lomE, miza lomV', ['zar', 'kos_medved', 'steber_les'].every(id => K[id] && K[id].trdV > 0 && K[id].lomE > 0) && K.miza && K.miza.lomV > 0);
}

// ---- miza: pod lomV (7 m/s) se odrine cela, nad njo razpade; avto gre naprej
{ const a = vozi(5, { kind: 'miza', y: Y }), p = prazno[5];
  check('miza pri 18 km/h: ostane cela, avto jo odrine in se upočasni', !a.b.dead && a.away > 0.3 && a.v < p.v - 0.05 && a.mimo > -3, `odrinjena ${a.away.toFixed(2)} m, avto ${a.v.toFixed(2)} namesto ${p.v.toFixed(2)} m/s`);
  const b = vozi(12, { kind: 'miza', y: Y }), q = prazno[12], kosi = b.b.parts.filter(x => !x.hidden && !x.dead);
  check('miza pri 43 km/h: razpade na ploščo, klopi in nogi', b.b.dead && kosi.length === 5 && kosi.map(x => x.kind).sort().join() === 'miza_k,miza_k,miza_n,miza_n,miza_p', `${kosi.length} kosov`);
  check('miza pri 43 km/h: avto gre skozi in izgubi malo hitrosti (manj kot 20 %)', b.mimo > 3 && b.v < q.v - 0.05 && b.v > 0.8 * q.v, `${b.v.toFixed(2)} namesto ${q.v.toFixed(2)} m/s`);
  const c = vozi(12, { kind: 'miza', y: Y }, null, 6), kc = c.b.parts, raz = kc.map(x => Math.hypot(x.x - c.b.x, x.z - c.b.z));   // (6 s: kosi so obležali)
  check('kosi mize obležijo na tleh blizu (do 25 m), nobeden pod tlemi', kc.every(x => x.y > Y - 0.05 && x.y < Y + 0.9) && Math.max(...raz) < 25 && Math.max(...raz) > 0.5, `do ${Math.max(...raz).toFixed(1)} m, višine ${kc.map(x => (x.y - Y).toFixed(2)).join(' ')}`);
}

// ---- žar, jeklen koš, lesen steber: pod trdV trdni (avto obstane, udarec kot ob steber), nad njo se sprostijo
for (const [kind, poc, hit] of [['zar', 3, 6], ['kos_medved', 5, 12], ['steber_les', 6, 20]]) {
  const a = vozi(poc, { kind, y: Y }), p = prazno[poc];
  check(`${kind} pri ${Math.round(poc * 3.6)} km/h: trden, stoji na mestu, avto se zaleti in obstane pred njim`, a.away < 0.02 && !a.b.trd.off && a.hit > 0 && a.mimo < 0 && a.vmin < 0.5 * poc, `premik ${a.away.toFixed(3)} m, udarec ${a.hit.toFixed(2)}, avto ${a.mimo.toFixed(1)} m pred njim`);
  const b = vozi(hit, { kind, y: Y }), q = prazno[hit];
  check(`${kind} pri ${Math.round(hit * 3.6)} km/h: se sprosti in pade, avto gre naprej počasneje (ne pod 60 %)`, b.b.trd.off && b.away > 0.3 && b.mimo > 2 && b.v < q.v - 0.1 && b.v > 0.6 * q.v, `premik ${b.away.toFixed(1)} m, avto ${b.v.toFixed(2)} namesto ${q.v.toFixed(2)} m/s`);
}

// ---- kulise (narisani kosi pokrajine, World.kulisa): majhno drevo se podre, tabla na stebrih drži počasi in popusti hitro
{ const a = vozi(5, { kind: 'drevesce_3', y: Y, kos: [0, 0, 0, 0, 3, 0, 1, 0, 0] }), p = prazno[5];
  check('drevesce (3 m) pri 18 km/h: se podre, avto gre naprej skoraj enako hitro (nad 85 %)', a.b.trd.off && a.away > 0.3 && a.mimo > 2 && a.v > 0.85 * p.v, `premik ${a.away.toFixed(1)} m, avto ${a.v.toFixed(2)} namesto ${p.v.toFixed(2)} m/s`);
  check('kulisa: jedro hrani izhodiščno lego in sledi oglišč za izris (b.home, b.kos)', Array.isArray(a.b.home) && a.b.home.length === 5 && a.b.kos && a.b.kos.length === 9);
  const b = vozi(12, { kind: 'drevesce_4', y: Y }), q = prazno[12];
  check('drevesce (4 m) pri 43 km/h: se podre, avto izgubi malo hitrosti (ne pod 80 %)', b.b.trd.off && b.away > 0.3 && b.mimo > 3 && b.v < q.v && b.v > 0.8 * q.v, `avto ${b.v.toFixed(2)} namesto ${q.v.toFixed(2)} m/s`);
  const c = vozi(3, { kind: 'tabla_4', y: Y });
  check('tabla na stebrih (4 m) pri 11 km/h: drži, avto obstane pred njo', c.away < 0.02 && !c.b.trd.off && c.hit > 0 && c.mimo < 0, `premik ${c.away.toFixed(3)} m`);
  const d = vozi(12, { kind: 'tabla_4', y: Y });
  check('tabla na stebrih (4 m) pri 43 km/h: popusti, avto gre naprej počasneje (ne pod 60 %)', d.b.trd.off && d.away > 0.3 && d.mimo > 2 && d.v < q.v - 0.1 && d.v > 0.6 * q.v, `avto ${d.v.toFixed(2)} namesto ${q.v.toFixed(2)} m/s`);
  const e = vozi(3, { kind: 'tabla_4', y: Y, lat: 1.5 }), f = vozi(3, { kind: 'tabla_1', y: Y, lat: 1.5 });
  check('tabla drži po vsej širini (stebri med robovoma), ozka tabla ob strani pa avta ne ustavi', !e.b.trd.off && e.hit > 0 && e.mimo < 0 && f.mimo > 2, `široka ${e.mimo.toFixed(1)} m, ozka ${f.mimo.toFixed(1)} m`);
  check('izbira po višini: do 4 m drevesce (deblo do 10 cm), višje in krivenčasto drevje trdno', S.drevesce(2) === 'drevesce_2' && S.drevesce(3) === 'drevesce_3' && S.drevesce(4) === 'drevesce_4' && S.drevesce(4.5) === null && S.drevesce(2.5, 0.125) === null);
}

// ---- debelo deblo ('trdno'): ustavi avto pri vsaki hitrosti, v vseh načinih trkov
for (const cv of [6, 1]) { C.setTest({ cv }); const slabo = [];
  for (const v of [5, 12, 20]) { const a = vozi(v, { kind: 'trdno', r: 0.25 }); if (!(a.mimo < 0.2 && a.hit > 0)) slabo.push(`${v} m/s: ${a.mimo.toFixed(1)} m mimo`); }
  check(`deblo s polmerom 25 cm ustavi avto pri 18, 43 in 72 km/h (način trkov ${cv})`, !slabo.length, slabo.join('; ')); }
C.setTest({ cv: 6 });
{ const a = vozi(20, { kind: 'trdno', r: 0.25 });
  check('udarec v deblo pri 72 km/h poškoduje avto', a.hit > 0.5, `udarec ${a.hit.toFixed(2)}`); }

// ---- narisani predmeti z drugih prog (Chapman): miza v enem kosu, koša, klop, ograja, table
{ const p2 = vozi(2, null), q = prazno[12];
  const m = vozi(5, { kind: 'miza_kul', y: Y }), kk = vozi(12, { kind: 'kos_kul', y: Y }), kb = vozi(12, { kind: 'kos_beton', y: Y });
  check('narisana miza pri 18 km/h: odrine jo, ne razpade, avto gre naprej počasneje', m.away > 0.3 && !m.b.trd && m.v < prazno[5].v - 0.1 && m.v > 0.4 * prazno[5].v, `premik ${m.away.toFixed(1)} m, avto ${m.v.toFixed(2)} namesto ${prazno[5].v.toFixed(2)} m/s`);
  check('plastični koš odleti, betonski se komaj premakne in avtu vzame več hitrosti', kk.away > 1 && kk.v > 0.93 * q.v && kb.away < kk.away && kb.v < kk.v - 0.3 && kb.v > 0.6 * q.v, `plastični ${kk.away.toFixed(1)} m (avto ${kk.v.toFixed(2)}), betonski ${kb.away.toFixed(1)} m (avto ${kb.v.toFixed(2)}), prosto ${q.v.toFixed(2)} m/s`);
  { const ks = vozi(12, { kind: 'kos_stebricek', y: Y }); check('koš na stebričku odleti, avto skoraj ne izgubi hitrosti', ks.away > 1 && !ks.b.trd && ks.mimo > 3 && ks.v > 0.95 * q.v, `premik ${ks.away.toFixed(1)} m, avto ${ks.v.toFixed(2)} namesto ${q.v.toFixed(2)} m/s`); }
  for (const [kind, poc] of [['klop_kul', 2], ['ograja_kul', 2], ['tabla_s', 3], ['tabla_1d', 0], ['tabla_7', 3], ['svetilka_kul', 4]]) {
    const a = poc ? vozi(poc, { kind, y: Y }, null, 12) : { away: 0, b: { trd: {} }, hit: 1, mimo: -1 }, b = vozi(12, { kind, y: Y });   // (tabla_1d: stebriček 8 cm drži samo do 8 km/h, tako počasi ga avto brez plina ne doseže)
    check(`${kind}: ${poc ? 'pri ' + Math.round(poc * 3.6) + ' km/h drži, ' : ''}pri 43 km/h popusti in avto gre naprej (ne pod 60 %)`, a.away < 0.02 && !a.b.trd.off && a.hit > 0 && a.mimo < 0 && b.b.trd.off && b.away > 0.3 && b.mimo > 2 && b.v < q.v && b.v > 0.6 * q.v, `počasi premik ${a.away.toFixed(3)} m, avto ${a.mimo.toFixed(1)} m pred njim (prosto ${p2.mimo.toFixed(1)}); hitro premik ${b.away.toFixed(1)} m, avto ${b.v.toFixed(2)} namesto ${q.v.toFixed(2)} m/s`);
  } }

// ---- predmeti dirkalnega dne (World.p11): lahki odletijo in avta skoraj ne upočasnijo, težji ga upočasnijo bolj, najtežja ga zavreta in udrejo
{ const q = prazno[12], p5 = prazno[5], R = {}, slabo = [];
  const lahki = ['stozec_kul', 'kol_kul', 'trak_kul', 'trak_d', 'stol_kul', 'gasilnik_kul', 'zastava_kul', 'miza_zl', 'bala_kul', 'sod_kul', 'soncnik_kul', 'vreca_kul', 'gume_kul', 'zapora_kul', 'zapora_d', 'sotor_kul'];
  for (const kind of lahki.concat(['gume_v', 'wc_kul', 'sotor_v', 'zapora_voda', 'bala_v'])) R[kind] = vozi(12, { kind, y: Y });
  for (const kind of lahki) { const a = R[kind]; if (!(a.away > 1 && a.mimo > 3 && !a.b.trd && a.v > 0.96 * q.v)) slabo.push(`${kind}: premik ${a.away.toFixed(1)} m, avto ${(a.v / q.v).toFixed(3)}`); }
  check('lahki predmeti dirkalnega dne pri 43 km/h odletijo ali se prevrnejo, avto izgubi manj kot 4 % hitrosti', !slabo.length, slabo.join('; '));
  const sr = ['gume_v', 'wc_kul', 'sotor_v'].filter(k => !(R[k].away > 1 && R[k].mimo > 3 && R[k].v > 0.9 * q.v && R[k].v < 0.98 * q.v && R[k].P.dmg > 0));
  check('stena gum, prenosno stranišče in velik šotor: odrine jih, avto izgubi 2 do 10 % hitrosti in dobi udrtino', !sr.length, sr.map(k => `${k}: premik ${R[k].away.toFixed(1)} m, avto ${(R[k].v / q.v).toFixed(3)}, škoda ${R[k].P.dmg}`).join('; '));
  const te = ['zapora_voda', 'bala_v'].filter(k => !(R[k].away > 0.3 && R[k].away < R.zapora_kul.away && R[k].mimo > 3 && R[k].v > 0.8 * q.v && R[k].v < 0.94 * q.v && R[k].P.dmg > R.zapora_kul.P.dmg));
  check('vodna pregrada in velika bala pri 43 km/h: komaj se premakneta, avto izgubi 6 do 20 % hitrosti, udrtina večja kot od jeklene ograje', !te.length, te.map(k => `${k}: premik ${R[k].away.toFixed(1)} m, avto ${(R[k].v / q.v).toFixed(3)}, škoda ${R[k].P.dmg}`).join('; '));
  const a = vozi(5, { kind: 'zapora_voda', y: Y }), b = vozi(5, { kind: 'stozec_kul', y: Y });
  check('pri 18 km/h vodna pregrada avto močno zavre (več kot 25 %), stožec ne (manj kot 2 %)', a.v < 0.75 * p5.v && a.mimo > 0 && b.v > 0.98 * p5.v, `pregrada ${(a.v / p5.v).toFixed(3)}, stožec ${(b.v / p5.v).toFixed(3)}`);
  const c = vozi(12, { kind: 'sotor_v', y: Y, lat: 0.6 }), d = vozi(12, { kind: 'sotor_v', y: Y, yaw: Math.PI / 2 });
  check('velik šotor se odrine tudi ob zadetku mimo sredine in počez (avto ne gre skozenj, kot da ga ni)', c.away > 0.5 && d.away > 0.5 && c.v < 0.99 * q.v && d.v < 0.99 * q.v, `mimo sredine ${c.away.toFixed(1)} m (${(c.v / q.v).toFixed(3)}), počez ${d.away.toFixed(1)} m (${(d.v / q.v).toFixed(3)})`);
  const m = S.TABELA.filter(r => /_kul$|^trak_d$|^zapora_d$|^zapora_voda$|^gume_v$|^bala_v$|^sotor_v$|^miza_zl$/.test(r.vrsta || '')).filter(r => { const K = vozi(3, { kind: r.vrsta, y: Y, prosto: false }).b.K; return K.m !== r.masa || !K.kul; });
  check('narisane vrste: masa v jedru je masa iz tabele, vse so kulise (riše jih svet proge)', !m.length, m.map(r => r.id).join(', '));
}

// ---- stari predmeti: stožec in znak kot prej (nista trdna, ne razpadeta drugače)
{ const a = vozi(12, { kind: 'cone', y: Y, prosto: false }), b = vozi(12, { kind: 'sign', y: Y, prosto: false }), q = prazno[12];
  check('stožec in prometni znak odletita, avto ju komaj čuti', a.away > 1 && b.away > 0.5 && !a.b.trd && !b.b.trd && a.v > 0.97 * q.v && b.v > 0.9 * q.v, `stožec ${a.away.toFixed(1)} m, znak ${b.away.toFixed(1)} m`); }
C.setTest(null);

// ---- the world's own things beside a road without a fence (p11Svet in js/world.js): signs and small trees give way, thick trunks hold ----
{ const vm = require('vm'), { buildWorld } = require('./lib/svet.js'), say = console.log, warn = console.warn; let W = null, err = null;
  console.log = () => {}; console.warn = (...a) => { if (a[0] === 'p11Svet') err = a[1]; };
  try { W = buildWorld(C, 'ngorongoro', { density: 1, tier: 2, pred: (ctx) => vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/trki/predmeti.js'), 'utf8') + '\n;globalThis.TRKI_PREDMETI = TRKI_PREDMETI;', ctx) }); } catch (e) { err = e; } finally { console.log = say; console.warn = warn; }
  const P = (W && W.out.props) || [], k = (W && W.out.p11Svet) || 0, N = P.slice(P.length - k), q = {};
  check('svet proge brez ograje: predmeti iz pokrajine so vpisani (Ngorongoro)', !err && k > 0, err ? String(err.message || err) : k + ' predmetov');
  check('svet: vsak je ali trden steber ali kulisa z lastnimi oglišči', N.every(b => b.kind === 'trdno' ? b.r > 0 && b.r <= 2.1 : b.prosto && b.kos && (b.kos.inst ? b.kos.inst.length === 3 : b.kos.length >= 9 && b.kos.length % 3 === 0)));
  check('svet: nobeden ne stoji na cesti', N.every(b => { W.T.query(b.x, b.z, -1, q); return Math.abs(q.d) >= W.T.w + (b.kind === 'trdno' ? 0.5 - 1e-6 : 0.1 - 1e-6); }));
  check('svet: majhno drevo iz skupne mreže se podre, tabla se razbije, debelo deblo drži', N.some(b => /^drevesce_/.test(b.kind) && b.kos && b.kos.inst) && N.some(b => /^tabla_/.test(b.kind)) && N.some(b => b.kind === 'trdno'),
    Object.entries(N.reduce((a, b) => (a[b.kind] = (a[b.kind] || 0) + 1, a), {})).map(e => e.join(' ')).join(', '))
  const VE = (W && W.out.p11Velike) || [];
  check('svet: hiše in skale v dosegu avtov so trdne (visoke vsaj 1 m, dolge največ 20 m, ne na cesti)', VE.length > 0 && VE.every(v => { W.T.query(v.x, v.z, -1, q); return v.h >= 1 && v.l <= 20 && Math.abs(q.d) > W.T.w + 0.5; }) && VE.some(v => v.n > 0),
    VE.length + ' velikih, ' + VE.reduce((a, v) => a + v.n, 0) + ' krogov');
  // isti svet, drevesa skupne mreže brana od zadnjega proti prvemu: vsako drevo mora dati isti izid (izmerjeni premer debla ne sme biti odvisen od tega, katero drevo je bilo na vrsti prej)
  const drev = (w) => { const p = (w && w.out.props) || [], m = (w && w.out.p11Svet) || 0; return p.slice(p.length - m).filter(b => b.drevo || (b.kos && b.kos.inst)).map(b => b.kind + ' ' + b.x.toFixed(2) + ' ' + b.z.toFixed(2) + (b.r ? ' ' + b.r.toFixed(3) : '')).sort(); };
  const IM = W && W.THREE.InstancedMesh.prototype, g0 = IM && IM.getMatrixAt; let W2 = null;
  if (IM) { IM.getMatrixAt = function (i, m) { return g0.call(this, this.count - 1 - i, m); }; console.log = () => {}; console.warn = () => {};
    try { W2 = buildWorld(C, 'ngorongoro', { density: 1, tier: 2, pred: (ctx) => vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/trki/predmeti.js'), 'utf8') + '\n;globalThis.TRKI_PREDMETI = TRKI_PREDMETI;', ctx) }); } catch (e) { W2 = null; } finally { IM.getMatrixAt = g0; console.log = say; console.warn = warn; } }
  const d1 = drev(W), d2 = drev(W2);
  check('svet: ista drevesa v obrnjenem vrstnem redu dajo isti izid (trdno ali drevesce, isti premer)', d1.length > 10 && d1.length === d2.length && d1.every((x, i) => x === d2[i]), d1.length + ' / ' + d2.length + ' dreves, razlik ' + (d1.filter(x => !d2.includes(x)).length + d2.filter(x => !d1.includes(x)).length)); }

// vožnja v svetu proge (tools/trki/predmeti-proge.js, vse proge: `node tools/trki/predmeti-proge.js`): zid ob cesti ustavi avto, tabla ob njem se razbije
{ const r = require('child_process').spawnSync(process.execPath, [path.join(ROOT, 'tools/trki/predmeti-proge.js'), 'sacalobra'], { encoding: 'utf8', timeout: 240000 });
  const v = (r.stdout || '').split('\n').find(l => /^sacalobra \|/.test(l)) || '', c = v.split('|').map(x => x.trim());
  check('vožnja na progi z ograjo (Sa Calobra): v zid se avto zaleti, tablo razbije', r.status === 0 && c[6] === 'ok' && c[8] === 'ok', v || String(r.stderr || r.error || '').slice(0, 200)); }

console.log(`\n${n - bad}/${n} ok`);
process.exit(bad ? 1 : 0);
