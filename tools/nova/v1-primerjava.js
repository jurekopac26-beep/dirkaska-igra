// Physics Test V1 (the branch physics-test-v1): the before/after comparison of the measurements that tools/nova/v1-meritve.js wrote.
// It reads the raw files of the original (main: "prej") and of the new model ("potem"), measured by the same tool under the same
// conditions, and writes the tables and exports: nothing here is measured or estimated, every number comes from the raw files.
//
//   node tools/nova/v1-primerjava.js --prej A-prej.json,B-prej.json --potem A-potem.json,B-potem.json [--stari D-stari.json] --izhod docs/nova-v1
//
// The raw files may be gzipped (name.json.gz, as kept in docs/nova-v1/surovo/): they are read as they are.
//
// Written to --izhod: primerjava.json (all of it), primerjava.md (the tables), and the CSV files: meritve.csv (one row for each car and
// measurement: before, after, the difference, the change in %, the target and the verdict), krogi.csv (every single lap), krogi-povzetek.csv,
// dirke.csv (every car of every race), dirke-povzetek.csv, drsenje.csv (every manoeuvre of the drift levels), drsenje-povzetek.csv,
// podlage.csv, flota.csv. A CSV file without rows (a part that was not measured, e.g. only races in --potem) is not written.
//
// The verdict (ocena) is given only where there is a stated target: the peak side grip of each class of car and the tyres' slip angle at
// the peak (the task's own bands), the ABS's wheel slip (the task: 10-15 %), the sine with dwell (the rule for stability control: the yaw
// rate 1.75 s after the steer's end under 20 % of its peak), a spin (none is better), the lap times' spread (smaller is better). Every
// other row shows the change only: a lap time or a braking distance is not "better" because it is shorter, it is right when it matches the car.
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const files = (k) => arg(k, '').split(',').filter(Boolean);
const OUTDIR = arg('--izhod', '');
if (!files('--prej').length || !files('--potem').length || !OUTDIR) { console.error('uporaba: --prej a.json,b.json --potem a.json,b.json [--stari d.json] --izhod <mapa>'); process.exit(2); }

// one version: its files joined (the parts kept by vehicle are merged, the lists are put end to end)
function load(list) {
  const out = { glave: [] };
  for (const f of list) { const raw = fs.readFileSync(f), j = JSON.parse((f.endsWith('.gz') ? zlib.gunzipSync(raw) : raw).toString('utf8'));
    out.glave.push({ datoteka: path.basename(f), oznaka: j.oznaka, commit: j.commit, datum: j.datum, node: j.node, stariModel: j.stariModel, trajanjeS: j.trajanjeS, pogoji: j.pogoji });
    out.vozila = out.vozila || j.vozila;
    for (const k of ['ravnina', 'enakost', 'drsenje']) if (j[k]) out[k] = Object.assign(out[k] || {}, j[k]);
    for (const k of ['krogi', 'tipke', 'ai']) if (j[k]) out[k] = (out[k] || []).concat(j[k]);
    if (j.flota) out.flota = j.flota; }
  return out;
}
const P = load(files('--prej')), Q = load(files('--potem')), S = arg('--stari', '') ? load(files('--stari')) : null;
const IDS = (Q.vozila || P.vozila).map(v => v.id), KIND = {}; for (const v of Q.vozila || P.vozila) KIND[v.id] = v.vrsta;
const AN = ['nizka', 'srednja', 'visoka'], SN = ['obicajen', 'drsec'];
const r = (x, d = 3) => x == null || typeof x !== 'number' || !Number.isFinite(x) ? null : +x.toFixed(d);
const get = (o, f) => { try { const v = f(o); return v === undefined ? null : v; } catch (e) { return null; } };
const mean = (a) => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
const sd = (a) => { if (a.length < 2) return null; const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) * (x - m), 0) / (a.length - 1)); };
const diff = (a, b) => typeof a === 'number' && typeof b === 'number' ? r(b - a, 3) : null;
const pct = (a, b) => typeof a === 'number' && typeof b === 'number' && a !== 0 ? r((b - a) / Math.abs(a) * 100, 1) : null;

// ---------------------------------------------------------------- the targets (the task's own bands and the public rules)
// the peak side acceleration on dry asphalt by the kind of car (the task: road 0.95-1.05 g, sports 1.05-1.2 g, GT on slicks 1.3-1.6 g,
// formula 1.6-1.8 g mechanical grip, more with the downforce at speed, truck 0.7-0.85 g)
const LAT = { pico: [0.95, 1.05], kaze: [1.05, 1.2], vortex: [1.05, 1.2], tiger: [1.3, 1.6], formula: [1.6, 1.8], titan: [0.7, 0.85] };
// the tyres' slip angle at the peak (the task: road tyres 5-8 deg, slicks 4-6 deg; none given for a truck)
const SLIP = { pico: [5, 8], kaze: [5, 8], vortex: [5, 8], tiger: [4, 6], formula: [4, 6] };
function band(v, b) { if (typeof v !== 'number' || !b) return null; return v < b[0] ? b[0] - v : v > b[1] ? v - b[1] : 0; }
function verdictBand(a, b, B) { const da = band(a, B), db = band(b, B); if (db == null) return ''; if (db === 0) return 'v cilju'; if (da == null) return 'izven cilja';
  return db < da - 1e-9 ? 'bližje cilju' : db > da + 1e-9 ? 'dlje od cilja' : 'enako daleč od cilja'; }
const T = {
  lat: (id, kmh) => { const b = LAT[id]; if (!b) return null; if (id === 'formula' && kmh > 60) return { b: [b[0], 9], txt: '≥ 1,6 g (mehanski oprijem 1,6–1,8 g + podtlak pri hitrosti; naloga)' };
    return { b, txt: b[0].toFixed(2).replace('.', ',') + '–' + b[1].toFixed(2).replace('.', ',') + ' g (naloga)' }; },
  slip: (id) => SLIP[id] ? { b: SLIP[id], txt: SLIP[id][0] + '–' + SLIP[id][1] + '° (naloga)' } : null,
  abs: () => ({ b: [0.10, 0.15], txt: '0,10–0,15 (naloga: ABS drži zdrs okoli vrha)' }),
  esc: () => ({ b: [0, 20], txt: '< 20 % (pravilo za ESC, sinus z zadržkom)' }),
};

// ---------------------------------------------------------------- the measurements on the plane (the game's default: visoka)
// [group, key, name, unit, getter, target, note]
const KRIV = 'krivina se spremeni tudi samo s hitrostjo: primerjaj prej in potem';
// (the formula loses the most speed under the handbrake, 80 to about 51-55 km/h: its steady slide at that speed is more than 3 degrees
// from the one at 80 km/h, so the settling read against the latter comes late or never; see porocilo.md, the probe of the slide in time)
const UMIR = { formula: 'umiritev se meri proti zdrsu pri 80 km/h; formula po ročni vozi 51–55 km/h (glej poročilo)' };
const ROWS = [
  ['1 Bočni pospešek', 'bocni60', 'Največji bočni pospešek, 60 km/h', 'g', o => o.bocniPomoc60.visoka.najG, (id) => T.lat(id, 60)],
  ['1 Bočni pospešek', 'bocni100', 'Največji bočni pospešek, 100 km/h', 'g', o => o.bocniPomoc.visoka.najG, (id) => T.lat(id, 100)],
  ['1 Bočni pospešek', 'bocni160', 'Največji bočni pospešek, 160 km/h', 'g', o => o.bocniPomoc160.visoka.najG, (id) => T.lat(id, 160), (id) => id === 'tiger' ? 'tiger ima podtlak (aero v definiciji avta): oprijem raste s hitrostjo, pas je mehanski' : ''],
  ['1 Bočni pospešek', 'polnVolan100', 'Bočni pospešek s polnim volanom (zadnje 4 s), 100 km/h', 'g', o => o.bocniPomoc.visoka.polnVolanG4s],
  ['2 Zaviranje', 'zavora100', 'Zavorna pot 100–0 km/h', 'm', o => o.zavora.visoka.pot],
  ['2 Zaviranje', 'zavora100G', 'Srednji pojemek 100–0 km/h', 'g', o => o.zavora.visoka.srednjiG],
  ['2 Zaviranje', 'zavora100srednja', 'Zavorna pot 100–0 km/h, pomoč Srednja', 'm', o => o.zavora.srednja.pot],
  ['2 Zaviranje', 'zavora100nizka', 'Zavorna pot 100–0 km/h, pomoč Nizka', 'm', o => o.zavora.nizka.pot],
  ['2 Zaviranje', 'zavora200', 'Zavorna pot 200–0 km/h', 'm', o => o.zavoraPomoc.visoka.z200.pot],
  ['2 Zaviranje', 'zavoraPol', 'Pol zavore 100–0 km/h', 'm', o => o.zavoraPomoc.visoka.pol.pot],
  ['2 Zaviranje', 'absZdrs', 'Srednji zdrs sprednjih koles med zaviranjem (ABS)', 'delež', o => o.zavora.visoka.zdrsSpredajSrednji, () => T.abs()],
  ['2 Zaviranje', 'absHz', 'Utripanje ABS', 'Hz', o => o.zavora.visoka.absHz],
  ['3 Pospeševanje', 'pospesek100', 'Pospešek 0–100 km/h', 's', o => o.pospesek.visoka.cas],
  ['3 Pospeševanje', 'pospesek200', 'Pospešek 0–200 km/h', 's', o => o.pospesek.visoka.cas200],
  ['3 Pospeševanje', 'najHitrost', 'Najvišja hitrost', 'km/h', o => o.najHitrost.visoka.kmh],
  ['4 Podkrmarjenje', 'ravnotezje', 'Ravnotežje na meji, 100 km/h (sprednji − zadnji kot zdrsa; + podkrmari)', '°', o => o.bocniPomoc.visoka.ravnotezje],
  ['4 Podkrmarjenje', 'podkrmGrad', 'Gradient podkrmarjenja, 100 km/h', '°/g', o => o.bocniPomoc.visoka.podkrmGrad],
  // (the path's curvature 1 s after the pedal, as a ratio of the steady corner's: below 1 the car runs wide; it also changes with the
  // speed alone, so it is compared before against after, not read on its own; the body's "nose out" is no measure here: under power or
  // braking the body's slide changes with the speed by itself)
  ['4 Podkrmarjenje', 'plinKriv', 'Poln plin v ovinku (60 km/h): krivina poti po 1 s (razmerje; < 1 gre na široko)', '×', o => o.vOvinku.visoka.plin.krivinaPo1s, null, () => KRIV],
  ['4 Podkrmarjenje', 'plinKrivNizka', 'Poln plin v ovinku, pomoč Nizka: krivina poti po 1 s', '×', o => o.vOvinku.nizka.plin.krivinaPo1s, null, () => KRIV],
  ['4 Podkrmarjenje', 'zavoraKriv', 'Zavora 60 % v ovinku (100 km/h): krivina poti po 1 s', '×', o => o.vOvinku.visoka.zavora.krivinaPo1s, null, () => KRIV],
  ['5 Prekrmarjenje', 'spustRep', 'Spust plina v ovinku (100 km/h): rep ven', '°', o => o.vOvinku.visoka.spust.najRepVen],
  ['5 Prekrmarjenje', 'spustKriv', 'Spust plina v ovinku (100 km/h): krivina poti po 1 s (> 1 zavije ostreje)', '×', o => o.vOvinku.visoka.spust.krivinaPo1s, null, () => KRIV],
  ['5 Prekrmarjenje', 'zavoraRep', 'Zavora 60 % v ovinku (100 km/h): rep ven', '°', o => o.vOvinku.visoka.zavora.najRepVen],
  ['5 Prekrmarjenje', 'plinRep', 'Poln plin v ovinku (60 km/h): rep ven', '°', o => o.vOvinku.visoka.plin.najRepVen],
  ['5 Prekrmarjenje', 'plinRepNizka', 'Poln plin v ovinku, pomoč Nizka: rep ven', '°', o => o.vOvinku.nizka.plin.najRepVen],
  ['5 Prekrmarjenje', 'spustRepNizka', 'Spust plina v ovinku, pomoč Nizka: rep ven', '°', o => o.vOvinku.nizka.spust.najRepVen],
  ['6 Stabilnost', 'sinus175', 'Sinus z zadržkom: zasuk 1,75 s po koncu (% vrha)', '%', o => o.sinus.visoka.poln.zasukPo175s, () => T.esc()],
  ['6 Stabilnost', 'sinusZavrtel', 'Sinus z zadržkom: zavrtel', 'da/ne', o => o.sinus.visoka.poln.zavrtel, 'bool'],
  ['6 Stabilnost', 'stopnicaPrenihaj', 'Stopnica volana: prenihaj zasuka', '%', o => o.stopnica.visoka.prenihaj],
  ['6 Stabilnost', 'stopnicaDvig', 'Stopnica volana: odziv 10–90 %', 's', o => o.stopnica.visoka.dvig],
  ['6 Stabilnost', 'sunekUmiritev', 'Močan sunek (2,5 rad/s), umirjen voznik: umiritev', 's', o => o.sunek.visoka.mocanMiren.umiritevS],
  ['6 Stabilnost', 'sunekZavrtel', 'Močan sunek, umirjen voznik: zavrtel', 'da/ne', o => o.sunek.visoka.mocanMiren.zavrtel, 'bool'],
  ['6 Stabilnost', 'sunekGrobZavrtel', 'Močan sunek, grob voznik (plin ostane): zavrtel', 'da/ne', o => o.sunek.visoka.mocan.zavrtel, 'bool'],
  // (the tyres' peak is reached at Nizka, where the steer is the driver's own; Visoka holds the front wheels a little under it; the rear
  // axle of a car that understeers is under its own peak when the car is at its limit, so no target is set for it)
  ['7 Gume in zdrs', 'drsSpredajNizka', 'Kot zdrsa sprednjih koles na meji, 100 km/h, pomoč Nizka (vrh gume)', '°', o => o.bocniPomoc.nizka.drsSpredaj, (id) => T.slip(id)],
  ['7 Gume in zdrs', 'drsSpredaj', 'Kot zdrsa sprednjih koles na meji, 100 km/h', '°', o => o.bocniPomoc.visoka.drsSpredaj, null, () => 'brez cilja: Visoka drži volan malo pod vrhom gume'],
  ['7 Gume in zdrs', 'drsZadaj', 'Kot zdrsa zadnjih koles na meji, 100 km/h', '°', o => o.bocniPomoc.visoka.drsZadaj, null, () => 'brez cilja: pri avtu, ki podkrmari, zadnja os na meji avta ni na vrhu gume'],
  ['7 Gume in zdrs', 'bocniKot', 'Bočni kot karoserije na meji, 100 km/h', '°', o => o.bocniPomoc.visoka.bocniKot],
  ['7 Gume in zdrs', 'pasSkok', 'Prehod čez travo (pas): največji skok bočnega pospeška', 'g', o => o.prehodi.pasPomoc.visoka.najSkokBocnegaPospeska],
  ['7 Gume in zdrs', 'deljenaOdmik', 'Zaviranje z enima kolesoma na travi: odmik', 'm', o => o.prehodi.deljenaZavora.visoka.odmikM],
  ['7 Gume in zdrs', 'sirokoKot', 'Široko na travo in nazaj: največji zdrs ob vrnitvi', '°', o => o.prehodi.sirokoNaTravo.visoka.kotObVrnitvi],
  // (the handbrake for 0.8 s in a corner at 80 km/h, then the speed it left is kept: 'rocna' with the steer held, 'lovljenje' with a
  // driver who catches the slide; the settling is read against the slide of the steady corner at 80 km/h)
  ['8 Lovljenje', 'rocnaRep', 'Ročna zavora 0,8 s v ovinku (80 km/h): rep ven', '°', o => o.vOvinku.visoka.rocna.najRepVen],
  ['8 Lovljenje', 'rocnaUmiritev', 'Ročna zavora, volan ostane: umiritev po spustu', 's', o => o.vOvinku.visoka.rocna.umiritevS, null, (id) => UMIR[id]],
  ['8 Lovljenje', 'rocnaNihaji', 'Ročna zavora, volan ostane: menjave strani zdrsa', 'krat', o => o.vOvinku.visoka.rocna.nihaji],
  ['8 Lovljenje', 'rocnaZavrtel', 'Ročna zavora, volan ostane: zavrtel', 'da/ne', o => o.vOvinku.visoka.rocna.zavrtel, 'bool'],
  ['8 Lovljenje', 'lovljenjeUmiritev', 'Ročna zavora in lovljenje s protivolanom: umiritev', 's', o => o.vOvinku.visoka.lovljenje.umiritevS, null, (id) => UMIR[id]],
  ['8 Lovljenje', 'lovljenjeProti', 'Lovljenje: največ odvzetega volana (nad volanom ovinka: protivolan)', 'volan', o => o.vOvinku.visoka.lovljenje.najProtiVolan],
  ['8 Lovljenje', 'lovljenjeZavrtel', 'Lovljenje: zavrtel', 'da/ne', o => o.vOvinku.visoka.lovljenje.zavrtel, 'bool'],
  ['8 Lovljenje', 'rocnaRepNizka', 'Ročna zavora v ovinku, pomoč Nizka: rep ven', '°', o => o.vOvinku.nizka.rocna.najRepVen],
  ['8 Lovljenje', 'rocnaUmiritevNizka', 'Ročna zavora, volan ostane, pomoč Nizka: umiritev', 's', o => o.vOvinku.nizka.rocna.umiritevS, null, (id) => UMIR[id]],
  ['8 Lovljenje', 'lovljenjeZavrtelNizka', 'Lovljenje, pomoč Nizka: zavrtel', 'da/ne', o => o.vOvinku.nizka.lovljenje.zavrtel, 'bool'],
];
const meritve = [];
for (const id of IDS) { const a = P.ravnina && P.ravnina[id], b = Q.ravnina && Q.ravnina[id]; if (!a || !b) continue;
  for (const [grp, key, name, unit, f, tg, nt] of ROWS) {
    const va = get(a, f), vb = get(b, f), row = { vozilo: id, vrsta: KIND[id], skupina: grp, kljuc: key, meritev: name, enota: unit, prej: va, potem: vb, razlika: null, razlikaPct: null, cilj: '', ocena: '', opomba: (nt && nt(id)) || '' };
    if (tg === 'bool') { row.ocena = va === vb ? 'enako' : vb === false ? 'boljše (se ne zavrti več)' : 'slabše (zavrti se)'; }
    else { row.razlika = diff(va, vb); row.razlikaPct = pct(va, vb); const t = typeof tg === 'function' ? tg(id) : null; if (t) { row.cilj = t.txt; row.ocena = verdictBand(va, vb, t.b); } }
    if (va == null && vb != null) row.opomba = [row.opomba, 'stari model te številke nima'].filter(Boolean).join('; ');
    meritve.push(row); } }

// ---------------------------------------------------------------- the laps
const VERS = [['prej', P], ['potem', Q]];
const krogi = [], krogiPovzetek = [];
const runKinds = (E) => { const o = [['profil igre (1,00)', E.profilIgre]];
  if (E.najboljsiCist) o.push(['najboljši čist profil', E.najboljsiCist]); else o.push(['najboljši čist profil', null]);
  if (E.najboljsiCistLeteci) o.push(['najboljši čist leteči', E.najboljsiCistLeteci]);
  (E.profilIgreMotnja || []).forEach((x, i) => o.push(['profil igre + motnja, seme ' + (i + 1), x]));
  (E.najboljsiCistMotnja || []).forEach((x, i) => o.push(['najboljši čist + motnja, seme ' + (i + 1), x]));
  return o; };
function lapRows(tag, V) { for (const part of ['krogi', 'tipke']) for (const E of V[part] || []) for (const [kind, x] of runKinds(E)) { if (!x) continue;
  (x.krogi || []).forEach((t, i) => krogi.push({ razlicica: tag, vozilo: E.vozilo, vrsta: KIND[E.vozilo], proga: E.proga, voznik: E.voznik, pomoc: AN[E.pomoc], slog: SN[E.slog], vozba: kind, profilBocno: x.profilBocno, profilZavore: x.profilZavore,
    krog: i, vrstaKroga: i === 0 ? 'stoječi' : 'leteči', cas: t, koncal: x.koncal, cist: x.cist, cistLeteci: x.cistLeteci, resitve: x.resitve, zid: x.zid, zavrtel: x.zavrtel, izvenS4: x.izvenS4 })); } }
for (const [tag, V] of VERS) lapRows(tag, V);
const key = (E) => [E.vozilo, E.proga, E.voznik, E.pomoc, E.slog].join('|');
const pick = (V, part) => { const m = new Map(); for (const E of V[part] || []) m.set(key(E), E); return m; };
const stat = (x) => x && x.koncal ? { povprecje: x.povprecje, najhitrejsi: x.najhitrejsi, najpocasnejsi: x.najpocasnejsi, odklon: x.odklon, odklonPct: x.odklonPct, razpon: x.razpon, stojeci: x.stojeci, cist: x.cist, cistLeteci: x.cistLeteci, profil: x.profilBocno + '/' + x.profilZavore, leteci: (x.krogi || []).slice(1) } : null;
const noise = (arr) => { const ok = (arr || []).filter(x => x && x.koncal); if (!ok.length) return null; const all = [].concat(...ok.map(x => x.krogi.slice(1)));
  return { povprecje: r(mean(all), 3), najhitrejsi: r(Math.min(...all), 3), najpocasnejsi: r(Math.max(...all), 3), odklon: r(sd(all), 3), odklonPct: r(sd(all) / mean(all) * 100, 3), razpon: r(Math.max(...all) - Math.min(...all), 3), cistih: ok.filter(x => x.cist).length + '/' + arr.length, leteci: all }; };
for (const part of ['krogi', 'tipke']) { const A = pick(P, part), B = pick(Q, part);
  for (const [k, Eb] of B) { const Ea = A.get(k); if (!Ea) continue;
    for (const [kind, fa, fb, edge] of [['profil igre (1,00)', stat(Ea.profilIgre), stat(Eb.profilIgre), null], ['najboljši čist profil', stat(Ea.najboljsiCist), stat(Eb.najboljsiCist), [Ea.najboljsiNaRobuMreze, Eb.najboljsiNaRobuMreze]],
      ['profil igre + motnja (3 semena, 15 krogov)', noise(Ea.profilIgreMotnja), noise(Eb.profilIgreMotnja), null], ['najboljši čist + motnja (3 semena, 15 krogov)', noise(Ea.najboljsiCistMotnja), noise(Eb.najboljsiCistMotnja), null]]) {
      krogiPovzetek.push({ vozilo: Eb.vozilo, vrsta: KIND[Eb.vozilo], proga: Eb.proga, voznik: Eb.voznik, pomoc: AN[Eb.pomoc], slog: SN[Eb.slog], vozba: kind,
        prej: fa, potem: fb, razlikaPovprecje: fa && fb ? diff(fa.povprecje, fb.povprecje) : null, razlikaPovprecjePct: fa && fb ? pct(fa.povprecje, fb.povprecje) : null,
        razlikaOdklon: fa && fb ? diff(fa.odklon, fb.odklon) : null, ocenaEnakomernosti: fa && fb && fa.odklon != null && fb.odklon != null ? (fb.odklon < fa.odklon - 0.0005 ? 'boljše' : fb.odklon > fa.odklon + 0.0005 ? 'slabše' : 'enako') : '',
        robMreze: edge ? { prej: !!edge[0], potem: !!edge[1] } : null }); } } }

// ---------------------------------------------------------------- the races with rivals
const dirke = [], dirkePovzetek = [];
for (const [tag, V] of VERS) for (const R of V.ai || []) { if (R.ni) { dirkePovzetek.push({ razlicica: tag, vozilo: R.vozilo, proga: R.proga, varianta: R.razlicica, ni: R.ni }); continue; }
  for (const c of R.avti) dirke.push(Object.assign({ razlicica: tag, vozilo: R.vozilo, proga: R.proga, varianta: R.razlicica, tezavnost: R.tezavnost, mestoIgralca: R.mestoStart }, c, { krogi: c.krogi.join(' '), profil: c.profil ? c.profil.povpKmh : null }));
  const me = R.igralec || {}, ai = R.ai || {}, dmg = (R.avti || []).filter(c => !c.igralec && c.skoda != null).map(c => c.skoda * 100), dmgMe = (R.avti || []).find(c => c.igralec && c.skoda != null);   // (damage 0..1 in the raw files; here in %)
  dirkePovzetek.push({ razlicica: tag, vozilo: R.vozilo, vrsta: KIND[R.vozilo], proga: R.proga, varianta: R.razlicica, tezavnost: R.tezavnost, mestoStart: R.mestoStart, voznik: R.voznik, profilIgralca: R.profilIgralca, profilVseh: R.profilVseh,
    igralecLetece: me.letecePovp, igralecNajKrog: me.najKrog, igralecMesto: me.mestoCilj, aiLetece: ai.letecePovp, aiLeteceMin: ai.leteceMin, aiLeteceMax: ai.leteceMax, aiNajKrog: ai.najKrogMin,
    razlikaIgralecAi: diff(ai.letecePovp, me.letecePovp), razlikaIgralecAiPct: pct(ai.letecePovp, me.letecePovp), razlikaIgralecNajhitrejsiAi: diff(ai.leteceMin, me.letecePovp),
    aiKoncalo: ai.koncalo, tekmecev: R.tekmecev, aiOdstopi: ai.odstopi, aiResitve: ai.resitve, aiZid: ai.zid, aiTrkiAvti: ai.trkiAvti, aiZavrtel: ai.zavrtel, aiIzven4: ai.izven4, aiIzven4s: ai.izven4s,
    aiSkodaPovp: dmg.length ? r(mean(dmg), 1) : null, aiSkodaMax: dmg.length ? r(Math.max(...dmg), 1) : null, aiSkoda10: dmg.filter(x => x >= 10).length,
    igralecZid: me.zid, igralecTrki: me.trkiAvti, igralecResitve: me.resitve, igralecZavrtel: me.zavrtel, igralecSkoda: dmgMe ? r(dmgMe.skoda * 100, 1) : null, tekmeciLastniProfil: R.tekmeciLastniProfil == null ? null : R.tekmeciLastniProfil, nan: R.nan }); }

// ---------------------------------------------------------------- the drift levels
const drsenje = [], drsenjePovzetek = [];
for (const [tag, V] of VERS) for (const id of Object.keys(V.drsenje || {})) for (const x of V.drsenje[id]) drsenje.push(Object.assign({ razlicica: tag, vozilo: id }, x));
const dr = (tag, id, sl, lv, man, kmh) => drsenje.find(x => x.razlicica === tag && x.vozilo === id && x.slog === sl && x.stopnja === lv && x.manever === man && (kmh == null || x.kmh === kmh));
for (const id of IDS) for (const sl of SN) for (const lv of AN) { const row = { vozilo: id, vrsta: KIND[id], slog: sl, stopnja: lv };
  for (const [tag] of VERS) { const ok = drsenje.filter(x => x.razlicica === tag && x.vozilo === id && x.slog === sl && x.stopnja === lv && x.manever === 'ujetje'); if (!ok.length) continue;
    const good = ok.filter(x => x.ujetS != null && !x.zavrtel), p70 = dr(tag, id, sl, lv, 'plin', 70), p110 = dr(tag, id, sl, lv, 'plin', 110), d70 = dr(tag, id, sl, lv, 'drzanje', 70), d110 = dr(tag, id, sl, lv, 'drzanje', 110), s110 = dr(tag, id, sl, lv, 'spust', 110), b = dr(tag, id, sl, lv, 'osnove');
    row[tag] = { plin70Rep: p70 && p70.rep, plin70Drzi: p70 && p70.repDrzi, plin70Zavrtel: p70 && p70.zavrtel, plin110Rep: p110 && p110.rep, plin110Drzi: p110 && p110.repDrzi,
      drzanje70Pas: d70 && d70.vPasuS, drzanje70Povp: d70 && d70.repPovp, drzanje70Zavrtel: d70 && d70.zavrtel, drzanje110Pas: d110 && d110.vPasuS, drzanje110Povp: d110 && d110.repPovp, drzanje110Zavrtel: d110 && d110.zavrtel,
      spust110Rep: s110 && s110.rep, ujetoDelez: good.length + '/' + ok.length, ujetSPovp: good.length ? r(mean(good.map(x => x.ujetS)), 2) : null,
      bocniG100: b && b.bocniG100, zavora100M: b && b.zavora100M, pospesek100S: b && b.pospesek100S }; }
  if (VERS.some(([tag]) => row[tag])) drsenjePovzetek.push(row); }   // (a car, style and level no version measured: no row)

// ---------------------------------------------------------------- the surfaces (srednja: the ravnina's own; visoka: podlagePomoc)
const podlage = [];
for (const id of IDS) for (const lv of ['srednja', 'visoka']) for (const s of ['asfalt', 'robnik', 'trava', 'pesek']) { const row = { vozilo: id, vrsta: KIND[id], pomoc: lv, podlaga: s }; let any = false;
  for (const [tag, V] of VERS) { const o = V.ravnina && V.ravnina[id]; if (!o) continue; any = true; const src = lv === 'srednja' ? o.podlage : o.podlagePomoc && o.podlagePomoc[lv], x = src && src[s], a = src && src.asfalt;
    row[tag + 'BocniG'] = get(x, y => y.bocni.najG); row[tag + 'BocniDelez'] = r(get(x, y => y.bocni.najG) / get(a, y => y.bocni.najG), 3);
    row[tag + 'Zavora100M'] = get(x, y => y.zavora.pot); row[tag + 'Pospesek60S'] = get(x, y => y.pospesek60.cas); }
  if (any) podlage.push(row); }

// ---------------------------------------------------------------- the fleet (every car the player can choose, the ramp at srednja)
const flota = [];
if (P.flota && Q.flota) for (const b of Q.flota) { const a = P.flota.find(x => x.id === b.id) || {};
  flota.push({ id: b.id, cat: b.cat, pogon: b.pogon, masa: b.masa, prejBocni60: a.bocni60, potemBocni60: b.bocni60, prejBocni100: a.bocni100, potemBocni100: b.bocni100, prejZavora100: a.zavora100, potemZavora100: b.zavora100,
    prejPospesek100: a.pospesek100, potemPospesek100: b.pospesek100, napaka: b.napaka || a.napaka || null }); }

// ---------------------------------------------------------------- the old model held on the branch (--stari) against main: every number
function cmpDeep(a, b, at, out, skip) {
  if (a === b) { out.n++; return; }
  if (typeof a === 'number' && typeof b === 'number') { out.n++; if (!(Number.isNaN(a) && Number.isNaN(b))) out.razlike.push({ pot: at, main: a, stari: b }); return; }
  if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set(Object.keys(a).concat(Object.keys(b)))) { if (skip.includes(k)) continue; cmpDeep(a[k], b[k], at + '.' + k, out, skip); } return; }
  out.n++; out.razlike.push({ pot: at, main: a, stari: b });
}
let stari = null;
if (S) { const out = { n: 0, razlike: [] }, skip = ['stariModel', 'datum', 'trajanjeS', 'iskanje', 'casSim'];
  for (const part of ['ravnina', 'enakost']) if (S[part]) for (const id of Object.keys(S[part])) cmpDeep(P[part] && P[part][id], S[part][id], part + '.' + id, out, skip);
  for (const part of ['krogi', 'tipke']) for (const E of S[part] || []) { const A = (P[part] || []).find(x => key(x) === key(E)); cmpDeep(A, E, part + '.' + key(E), out, skip); }
  const aiKey = (E) => [E.razlicica, E.vozilo, E.proga].join('|');   // (the races with rivals: one for each version, car and track)
  for (const E of S.ai || []) { const A = (P.ai || []).find(x => aiKey(x) === aiKey(E)); cmpDeep(A, E, 'ai.' + aiKey(E), out, skip); }
  const deli = ['ravnina', 'enakost', 'krogi', 'tipke', 'ai'].filter(k => S[k] && Object.keys(S[k]).length);
  stari = { primerjanihStevil: out.n, razlik: out.razlike.length, razlike: out.razlike.slice(0, 50), enako: out.razlike.length === 0, deli, glave: S.glave }; }

// ---------------------------------------------------------------- the files
fs.mkdirSync(OUTDIR, { recursive: true });
const csvCell = (v) => { if (v == null) return ''; if (typeof v === 'object') v = JSON.stringify(v); const s = String(v); return /[";\n,]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
function csv(name, rows, cols) { if (!rows.length) return; cols = cols || [...new Set([].concat(...rows.map(x => Object.keys(x))))];
  fs.writeFileSync(path.join(OUTDIR, name), [cols.join(',')].concat(rows.map(x => cols.map(c => csvCell(x[c])).join(','))).join('\n') + '\n'); }
const flatSum = (rows) => rows.map(x => { const o = Object.assign({}, x); for (const t of ['prej', 'potem']) { const s = x[t]; delete o[t]; if (s) for (const k of Object.keys(s)) o[t + '_' + k] = Array.isArray(s[k]) ? s[k].join(' ') : s[k]; } if (o.robMreze) { o.robMrezePrej = o.robMreze.prej; o.robMrezePotem = o.robMreze.potem; } delete o.robMreze; return o; });
const flatDr = (rows) => rows.map(x => { const o = { vozilo: x.vozilo, vrsta: x.vrsta, slog: x.slog, stopnja: x.stopnja }; for (const t of ['prej', 'potem']) if (x[t]) for (const k of Object.keys(x[t])) o[t + '_' + k] = x[t][k]; return o; });
csv('meritve.csv', meritve, ['vozilo', 'vrsta', 'skupina', 'kljuc', 'meritev', 'enota', 'prej', 'potem', 'razlika', 'razlikaPct', 'cilj', 'ocena', 'opomba']);
csv('krogi.csv', krogi); csv('krogi-povzetek.csv', flatSum(krogiPovzetek)); csv('dirke.csv', dirke); csv('dirke-povzetek.csv', dirkePovzetek.map(x => Object.assign({}, x, { profilIgralca: x.profilIgralca ? x.profilIgralca.kL + '/' + x.profilIgralca.kB : '', profilVseh: x.profilVseh ? x.profilVseh.kL + '/' + x.profilVseh.kB : '' })));
csv('drsenje.csv', drsenje); csv('drsenje-povzetek.csv', flatDr(drsenjePovzetek)); csv('podlage.csv', podlage); csv('flota.csv', flota);
const meta = { opis: 'Fizika Test V1: primerjava meritev izvirne fizike nova (main) in novega modela (veja physics-test-v1); vse številke iz surovih datotek orodja tools/nova/v1-meritve.js', prej: P.glave, potem: Q.glave };
fs.writeFileSync(path.join(OUTDIR, 'primerjava.json'), JSON.stringify({ meta, meritve, krogiPovzetek, krogi, dirkePovzetek, dirke, drsenjePovzetek, podlage, flota, stari }, null, 1));

// ---------------------------------------------------------------- the Markdown tables
const f = (v, d = 2) => v == null ? '—' : typeof v === 'boolean' ? (v ? 'da' : 'ne') : typeof v === 'number' ? v.toFixed(d).replace('.', ',') : String(v);
const sg = (v, d = 2) => v == null ? '—' : (v > 0 ? '+' : '') + f(v, d);
const md = [];
md.push('# Fizika Test V1 – primerjava meritev (samodejno iz surovih podatkov)', '');
md.push('Ustvarjeno z `node tools/nova/v1-primerjava.js`. Vse številke so izmerjene, nobena ni ocenjena. Prej: ' + P.glave.map(g => '`' + g.datoteka + '` (commit ' + g.commit + ')').join(', ') + '. Potem: ' + Q.glave.map(g => '`' + g.datoteka + '` (commit ' + g.commit + ')').join(', ') + '.', '');
md.push('Pogoji: fizika nova, suho poletje, korak 1/120 s, privzete gume in gorivo, pomoč pri driftu Visoka (privzeta), slog Običajen, kjer ni napisano drugače. Stolpec »ocena« je izpolnjen samo, kjer obstaja cilj (glej `porocilo.md`).', '');
for (const id of IDS) { const rows = meritve.filter(x => x.vozilo === id); if (!rows.length) continue;
  md.push('## ' + id + ' – ' + KIND[id], '', '| skupina | meritev | enota | prej | potem | razlika | sprememba | cilj | ocena |', '|---|---|---|---:|---:|---:|---:|---|---|');
  for (const x of rows) { const d = x.enota === 'g' || x.enota === 'delež' ? 3 : 2; md.push('| ' + [x.skupina, x.meritev, x.enota, f(x.prej, d), f(x.potem, d), sg(x.razlika, d), x.razlikaPct == null ? '—' : sg(x.razlikaPct, 1) + ' %', x.cilj || '', [x.ocena, x.opomba].filter(Boolean).join('; ')].join(' | ') + ' |'); }
  md.push(''); }
let m0 = md.length;   // (a part none of the versions measured is left out: a comparison of the races alone has no laps, drift or surfaces)
md.push('## Krogi: povzetek (5 letečih krogov za stoječim)', '', '| vozilo | proga | voznik | vožnja | prej povpr. | potem povpr. | razlika | % | prej najhitr./najpočas. | potem najhitr./najpočas. | prej odklon | potem odklon | enakomernost |', '|---|---|---|---|---:|---:|---:|---:|---|---|---:|---:|---|');
for (const x of krogiPovzetek) { const a = x.prej, b = x.potem, e = x.robMreze;
  md.push('| ' + [x.vozilo, x.proga, x.voznik, x.vozba + (a && a.profil && x.vozba.startsWith('najboljši čist profil') ? ' (' + a.profil + (e && e.prej ? '*' : '') + ' → ' + (b ? b.profil + (e && e.potem ? '*' : '') : '—') + ')' : ''), f(a && a.povprecje, 3), f(b && b.povprecje, 3), sg(x.razlikaPovprecje, 3), x.razlikaPovprecjePct == null ? '—' : sg(x.razlikaPovprecjePct, 1) + ' %',
    a ? f(a.najhitrejsi, 3) + ' / ' + f(a.najpocasnejsi, 3) : '—', b ? f(b.najhitrejsi, 3) + ' / ' + f(b.najpocasnejsi, 3) : '—', f(a && a.odklon, 3), f(b && b.odklon, 3), x.ocenaEnakomernosti].join(' | ') + ' |'); }
md.push('', '\\* najboljši profil leži na robu iskalne mreže (bočno 0,25 ali 1,6; zavore 0,4 ali 1,6): iskanje ni obkrožilo najboljšega profila, zato je čas zgornja meja najboljšega čistega časa (zunaj mreže je lahko še hitrejši).', '');
md.push('## Krogi: posamezni časi (s), profil igre in najboljši čist profil', '', '| različica | vozilo | proga | voznik | vožnja | stoječi | 1 | 2 | 3 | 4 | 5 | čist |', '|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---|');
for (const [tag, V] of VERS) for (const part of ['krogi', 'tipke']) for (const E of V[part] || []) for (const [kind, x] of [['profil igre', E.profilIgre], ['najboljši čist', E.najboljsiCist]]) { if (!x) continue; const k = x.krogi || [];
  md.push('| ' + [tag, E.vozilo, E.proga, E.voznik, kind + (kind !== 'profil igre' ? ' ' + x.profilBocno + '/' + x.profilZavore : ''), f(k[0], 3), f(k[1], 3), f(k[2], 3), f(k[3], 3), f(k[4], 3), f(k[5], 3), x.cist ? 'da' : 'ne'].join(' | ') + ' |'); }
if (!krogiPovzetek.length && !krogi.length) { md.length = m0; if (md[md.length - 1] === '') md.pop(); }   // (the races' part brings its own blank line)
// whose speed profile the rivals drove, read from each measurement (Race._prof gives each its own car's profile only with the new physics in the dry)
const ownProf = () => 'Profil hitrosti tekmecev: ' + VERS.map(([tag]) => { const R = dirkePovzetek.filter(x => x.razlicica === tag && !x.ni);
  return tag + ' – lasten profil (iz gum in zavor lastnega avta) v ' + (R.some(x => x.tekmeciLastniProfil == null) ? '(ni podatka)' : R.filter(x => x.tekmeciLastniProfil > 0).length + ' od ' + R.length + ' dirk'); }).join(', ') + '; v drugih dirkah profil dosedanjega oprijema.';
md.push('', '## Dirke s tekmeci (7 tekmecev, 5 krogov; vožnja AI nespremenjena)', '', ownProf(), '', 'Leteči krogi so krogi 2–5. Težave AI so vsote vseh sedmih tekmecev: končalo/tekmecev, odstopi (uničen avto), dotiki zidu, trki z avti, zavrteli, sekunde s štirimi kolesi zunaj ceste; nato škoda tekmecev (povprečje na tekmeca / največja, v %). Škoda igralca je v zadnjem stolpcu.', '',
  '| vozilo | proga | varianta | prej: igralec / AI leteči | prej: igralec − AI | potem: igralec / AI leteči | potem: igralec − AI | prej / potem: mesto | prej AI: končalo, odstopi, zid, trki, zavrteli, izven 4 (s); škoda | potem AI: končalo, odstopi, zid, trki, zavrteli, izven 4 (s); škoda | prej / potem: škoda igralca (%) |', '|---|---|---|---|---:|---|---:|---|---|---|---|');
const aiProb = (x) => x.tekmecev == null ? '—' : [x.aiKoncalo + '/' + x.tekmecev, x.aiOdstopi, x.aiZid != null ? f(x.aiZid, 1) : '—', f(x.aiTrkiAvti, 1), x.aiZavrtel, f(x.aiIzven4s, 1)].join(', ') + (x.aiSkodaPovp == null ? '' : '; ' + f(x.aiSkodaPovp, 1) + ' / ' + f(x.aiSkodaMax, 0) + ' %');
const vsAi = (x) => x.razlikaIgralecAi == null ? '—' : sg(x.razlikaIgralecAi) + ' s (' + sg(x.razlikaIgralecAiPct, 1) + ' %)';
for (const b of dirkePovzetek.filter(x => x.razlicica === 'potem')) { const a = dirkePovzetek.find(x => x.razlicica === 'prej' && x.vozilo === b.vozilo && x.proga === b.proga && x.varianta === b.varianta) || {};
  md.push('| ' + [b.vozilo, b.proga, b.varianta, f(a.igralecLetece) + ' / ' + f(a.aiLetece), vsAi(a), f(b.igralecLetece) + ' / ' + f(b.aiLetece), vsAi(b), f(a.igralecMesto, 0) + ' / ' + f(b.igralecMesto, 0), aiProb(a), aiProb(b), f(a.igralecSkoda, 0) + ' / ' + f(b.igralecSkoda, 0)].join(' | ') + ' |'); }
m0 = md.length;
md.push('', '## Pomoč pri driftu: povzetek po stopnjah (na tipkah, ravna ploskev)', '', '| vozilo | slog | stopnja | plin 70: rep najv. / drži (prej → potem) | držanje 70: s v pasu 12–35° od 6 s (prej → potem) | držanje 110 | ujetje (prej → potem) | 0–100 s |', '|---|---|---|---|---|---|---|---|');
for (const x of drsenjePovzetek) { const a = x.prej || {}, b = x.potem || {};
  md.push('| ' + [x.vozilo, x.slog, x.stopnja, f(a.plin70Rep, 1) + ' / ' + f(a.plin70Drzi, 1) + ' → ' + f(b.plin70Rep, 1) + ' / ' + f(b.plin70Drzi, 1) + (b.plin70Zavrtel ? ' (zavrtel)' : ''), f(a.drzanje70Pas) + ' → ' + f(b.drzanje70Pas) + (b.drzanje70Zavrtel ? ' (zavrtel)' : ''),
    f(a.drzanje110Pas) + ' → ' + f(b.drzanje110Pas) + (b.drzanje110Zavrtel ? ' (zavrtel)' : ''), (a.ujetoDelez || '—') + ' → ' + (b.ujetoDelez || '—'), f(a.pospesek100S) + ' → ' + f(b.pospesek100S)].join(' | ') + ' |'); }
if (!drsenjePovzetek.length) md.length = m0;
m0 = md.length;
md.push('', '## Podlage (pomoč Srednja in Visoka): največji bočni pospešek 60 km/h in delež asfalta, 100–0 km/h', '', '| vozilo | pomoč | podlaga | prej g (delež) | potem g (delež) | prej 100–0 m | potem 100–0 m |', '|---|---|---|---|---|---:|---:|');
for (const x of podlage) md.push('| ' + [x.vozilo, x.pomoc, x.podlaga, f(x.prejBocniG, 3) + ' (' + f(x.prejBocniDelez, 2) + ')', f(x.potemBocniG, 3) + ' (' + f(x.potemBocniDelez, 2) + ')', f(x.prejZavora100M), f(x.potemZavora100M)].join(' | ') + ' |');
if (!podlage.length) md.length = m0;
if (flota.length) { md.push('', '## Flota (vsi avti, ki jih igralec lahko izbere; pomoč Srednja)', '', '| avto | vrsta | pogon | bočni 60 prej → potem (g) | bočni 100 prej → potem (g) | 100–0 prej → potem (m) | 0–100 prej → potem (s) |', '|---|---|---|---|---|---|---|');
  for (const x of flota) md.push('| ' + [x.id, x.cat, x.pogon, f(x.prejBocni60, 3) + ' → ' + f(x.potemBocni60, 3), f(x.prejBocni100, 3) + ' → ' + f(x.potemBocni100, 3), f(x.prejZavora100) + ' → ' + f(x.potemZavora100), f(x.prejPospesek100) + ' → ' + f(x.potemPospesek100)].join(' | ') + ' |'); }
if (stari) md.push('', '## Stari model na veji (`--stari`) proti `main`', '', 'Primerjani deli: ' + stari.deli.join(', ') + '. Primerjanih števil: ' + stari.primerjanihStevil + ', razlik: ' + stari.razlik + (stari.enako ? ' – stari model na veji da iste številke kot `main`.' : ' – glej `primerjava.json`, `stari.razlike`.'), '');
fs.writeFileSync(path.join(OUTDIR, 'primerjava.md'), md.join('\n') + '\n');
console.log('zapisano v ' + OUTDIR + ': meritev ' + meritve.length + ', krogov ' + krogi.length + ', dirk ' + dirkePovzetek.length + ', drsenje ' + drsenje.length + ' vrstic' + (stari ? ', stari: ' + stari.razlik + ' razlik od ' + stari.primerjanihStevil : ''));
