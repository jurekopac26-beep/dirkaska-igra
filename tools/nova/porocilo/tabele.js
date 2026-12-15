// helper for docs/nova-v1/porocilo.md: compact tables straight from docs/nova-v1/primerjava.json (no number typed by hand)
const j = require('../../../docs/nova-v1/primerjava.json');
const SIX = ['pico', 'kaze', 'vortex', 'tiger', 'formula', 'titan'];
const f = (x, d = 2) => x == null || Number.isNaN(x) ? '—' : typeof x === 'boolean' ? (x ? 'da' : 'ne') : typeof x === 'string' ? x : x.toFixed(d).replace('.', ',').replace(/^-/, '−');
const sg = (x, d = 2) => x == null ? '—' : (x > 0 ? '+' : '') + f(x, d);
const pf = (p) => p ? String(p).replace(/\./g, ',') : '—';
const vrsta = Object.fromEntries(j.meritve.map(m => [m.vozilo, m.vrsta]));
const VR = (s) => String(s).replace(/sportni/g, "športni");
const out = [];
function tab(key, d = 2) {
  const rows = SIX.map(v => j.meritve.find(m => m.vozilo === v && m.kljuc === key)).filter(Boolean);
  const m0 = rows[0]; const hasCilj = rows.some(r => r.cilj);
  out.push('', `**${m0.meritev}** (${m0.enota})`, '');
  out.push('| vozilo | prej | potem | razlika | sprememba' + (hasCilj ? ' | cilj | ocena' : '') + ' |', '|---|---:|---:|---:|---:' + (hasCilj ? '|---|---' : '') + '|');
  for (const r of rows) out.push('| ' + [r.vozilo + ' – ' + VR(r.vrsta), f(r.prej, d), f(r.potem, d), sg(r.razlika, d), r.razlikaPct == null ? '—' : sg(r.razlikaPct, 1) + ' %'].concat(hasCilj ? [r.cilj || '—', r.ocena || '—'] : []).join(' | ') + ' |');
  const notes = rows.filter(r => r.opomba), same = notes.length === rows.length && notes.every(r => r.opomba === notes[0].opomba);
  if (same) out.push('', '_Opomba: ' + notes[0].opomba + '._');
  else if (notes.length) out.push('', '_Opomba: ' + notes.map(r => r.vozilo + ': ' + r.opomba).join('; ') + '._');
}
const which = process.argv[2];
if (which === 'keys') for (const kd of process.argv[3].split(',')) { const [k, d] = kd.split(':'); tab(k, +(d || 2)); }
if (which === 'povzetek') {
  const M = (v, k) => j.meritve.find(m => m.vozilo === v && m.kljuc === k);
  const pp = (v, k, d) => { const r = M(v, k); return r ? f(r.prej, d) + ' → ' + f(r.potem, d) : '—'; };
  out.push('', '**Vožnja na ravnini (pomoč Visoka, slog Običajen): prej → potem**', '',
    '| vozilo | bočni pospešek 100 km/h (g) | 100–0 km/h (m) | 0–100 km/h (s) | gradient podkrmarjenja (°/g) | spust plina v ovinku: rep ven (°) | stopnica volana: prenihaj (%) | kot zdrsa spredaj na meji, Nizka (°) |',
    '|---|---|---|---|---|---|---|---|');
  for (const v of SIX) out.push('| ' + [v + ' – ' + VR(vrsta[v]), pp(v, 'bocni100', 3), pp(v, 'zavora100', 2), pp(v, 'pospesek100', 2), pp(v, 'podkrmGrad', 2), pp(v, 'spustRep', 2), pp(v, 'stopnicaPrenihaj', 1), pp(v, 'drsSpredajNizka', 2)].join(' | ') + ' |');
  const K = (v, p, vz) => j.krogiPovzetek.find(r => r.voznik === 'avtopilot' && r.proga === p && r.vozilo === v && r.vozba.startsWith(vz) && !/motnja/.test(r.vozba));
  const kk = (v, p, vz) => { const k = K(v, p, vz); return k ? f(k.prej.povprecje, 2) + ' → ' + f(k.potem.povprecje, 2) + ' (' + sg(k.razlikaPovprecjePct, 1) + ' %)' : '—'; };
  out.push('', '**Krogi: povprečje petih zaporednih letečih krogov, avtopilot igre, pomoč Visoka (s): prej → potem**', '',
    '| vozilo | Jezero, profil igre | Jezero, najboljši čist profil | Toskana, profil igre | Toskana, najboljši čist profil |', '|---|---|---|---|---|');
  for (const v of SIX) out.push('| ' + [v + ' – ' + VR(vrsta[v]), kk(v, 'jezero', 'profil igre'), kk(v, 'jezero', 'najboljši čist profil'), kk(v, 'toskana', 'profil igre'), kk(v, 'toskana', 'najboljši čist profil')].join(' | ') + ' |');
}
if (which === 'meritve') {
  for (const [k, d] of [['bocni60', 3], ['bocni100', 3], ['bocni160', 3], ['zavora100', 2], ['zavora100G', 3], ['zavora100nizka', 2], ['zavora200', 2], ['absZdrs', 3], ['absHz', 1], ['pospesek100', 2], ['pospesek200', 2], ['najHitrost', 1],
    ['ravnotezje', 2], ['podkrmGrad', 2], ['zavoraKriv', 2], ['spustRep', 2], ['zavoraRep', 2], ['plinRep', 2], ['plinRepNizka', 2], ['spustRepNizka', 2], ['sinus175', 1], ['sinusZavrtel', 0], ['stopnicaPrenihaj', 1], ['stopnicaDvig', 2], ['sunekUmiritev', 2], ['sunekZavrtel', 0], ['sunekGrobZavrtel', 0],
    ['drsSpredajNizka', 2], ['drsSpredaj', 2], ['drsZadaj', 2], ['bocniKot', 2], ['pasSkok', 3], ['deljenaOdmik', 2], ['sirokoKot', 2], ['rocnaRep', 2], ['rocnaUmiritev', 2], ['rocnaZavrtel', 0], ['lovljenjeZavrtel', 0]]) tab(k, d);
}
if (which === 'krogi') {
  for (const vz of ['profil igre', 'najboljši čist profil', 'najboljši čist + motnja']) for (const p of ['jezero', 'toskana']) {
    const rows = j.krogiPovzetek.filter(k => k.voznik === 'avtopilot' && k.proga === p && k.vozba.startsWith(vz) && (/motnja/.test(vz) || !/motnja/.test(k.vozba)));
    out.push('', `**${p === 'jezero' ? 'Jezero' : 'Toskana'} – avtopilot, ${rows[0].vozba}**`, '');
    out.push('| vozilo | prej: povprečje | potem: povprečje | razlika | sprememba | prej: najhitrejši / najpočasnejši | potem: najhitrejši / najpočasnejši | prej / potem: odklon (s) | prej / potem: čisto | prej / potem: profil |', '|---|---:|---:|---:|---:|---|---|---|---|---|');
    for (const v of SIX) { const k = rows.find(r => r.vozilo === v); if (!k) continue; const a = k.prej, b = k.potem, e = k.robMreze || {};
      out.push('| ' + [v, f(a.povprecje, 3), f(b.povprecje, 3), sg(k.razlikaPovprecje, 3), sg(k.razlikaPovprecjePct, 1) + ' %', f(a.najhitrejsi, 3) + ' / ' + f(a.najpocasnejsi, 3), f(b.najhitrejsi, 3) + ' / ' + f(b.najpocasnejsi, 3), f(a.odklon, 3) + ' / ' + f(b.odklon, 3), (a.cistih ? a.cistih + ' semen' : a.cistLeteci ? 'da' : 'ne') + ' / ' + (b.cistih ? b.cistih + ' semen' : b.cistLeteci ? 'da' : 'ne'), pf(a.profil) + (e.prej ? '*' : '') + ' / ' + pf(b.profil) + (e.potem ? '*' : '')].join(' | ') + ' |'); }
  }
}
if (which === 'posamezni') {
  for (const p of ['jezero', 'toskana']) { out.push('', `**${p === 'jezero' ? 'Jezero' : 'Toskana'}: posamezni leteči krogi (s), avtopilot**`, '', '| vozilo | vožnja | prej: krogi 1–5 | potem: krogi 1–5 |', '|---|---|---|---|');
    for (const v of SIX) for (const vz of ['profil igre', 'najboljši čist profil']) { const k = j.krogiPovzetek.find(r => r.voznik === 'avtopilot' && r.proga === p && r.vozilo === v && r.vozba.startsWith(vz) && !/motnja/.test(r.vozba)); if (!k) continue;
      out.push('| ' + [v, vz, k.prej.leteci.map(x => f(x, 3)).join('; '), k.potem.leteci.map(x => f(x, 3)).join('; ')].join(' | ') + ' |'); } }
}
if (which === 'dirke') {
  out.push('', '| vozilo | proga | varianta | prej: igralec / AI | prej: igralec − AI | potem: igralec / AI | potem: igralec − AI | prej / potem: mesto | potem AI: končalo, odstopi, zid, izven 4 (s) |', '|---|---|---|---|---:|---|---:|---|---|');
  for (const va of ['osnova', 'cistIgralec', 'profilVseh', 'lahka', 'tezka']) for (const v of SIX) for (const p of ['jezero', 'toskana']) {
    const a = j.dirkePovzetek.find(x => x.razlicica === 'prej' && x.vozilo === v && x.proga === p && x.varianta === va), b = j.dirkePovzetek.find(x => x.razlicica === 'potem' && x.vozilo === v && x.proga === p && x.varianta === va); if (!a || !b) continue;
    const vs = (x) => x.razlikaIgralecAi == null ? '—' : sg(x.razlikaIgralecAi) + ' s (' + sg(x.razlikaIgralecAiPct, 1) + ' %)';
    out.push('| ' + [v, p, va, f(a.igralecLetece) + ' / ' + f(a.aiLetece), vs(a), f(b.igralecLetece) + ' / ' + f(b.aiLetece), vs(b), f(a.igralecMesto, 0) + ' / ' + f(b.igralecMesto, 0), [b.aiKoncalo + '/' + b.tekmecev, b.aiOdstopi, f(b.aiZid, 0), f(b.aiIzven4s, 0)].join(', ')].join(' | ') + ' |'); }
}
if (which === 'stisnjeno') {   // one compact table: the six cars, a column per key: prej → potem (change %)
  const ks = process.argv[3].split(',').map(kd => { const [k, d] = kd.split(':'); return [k, +(d || 2)]; });
  const M = (v, k) => j.meritve.find(m => m.vozilo === v && m.kljuc === k);
  out.push('', '| vozilo | ' + ks.map(([k]) => { const m = M('pico', k); return m.meritev + ' (' + m.enota + ')'; }).join(' | ') + ' |', '|---|' + ks.map(() => '---').join('|') + '|');
  for (const v of SIX) out.push('| ' + [v + ' – ' + VR(vrsta[v])].concat(ks.map(([k, d]) => { const r = M(v, k); if (!r) return '—';
    return f(r.prej, d) + ' → ' + f(r.potem, d) + (r.razlikaPct == null || typeof r.prej === 'boolean' ? '' : ' (' + sg(r.razlikaPct, 1) + ' %)'); })).join(' | ') + ' |');
}
if (which === 'tipke') {   // the same autopilot with its hands on the keys: averages of the five flying laps
  out.push('', '| vozilo | proga | vožnja | prej: povprečje (s) | potem: povprečje (s) | sprememba | prej / potem: odklon (s) | prej / potem: čisto |', '|---|---|---|---:|---:|---:|---|---|');
  for (const p of ['jezero', 'toskana']) for (const v of SIX) for (const vz of ['profil igre', 'najboljši čist profil']) {
    const k = j.krogiPovzetek.find(r => r.voznik === 'avtopilot na tipkah' && r.proga === p && r.vozilo === v && r.vozba.startsWith(vz) && !/motnja/.test(r.vozba)); if (!k) continue;
    out.push('| ' + [v, p === 'jezero' ? 'Jezero' : 'Toskana', vz, f(k.prej.povprecje, 3), f(k.potem.povprecje, 3), sg(k.razlikaPovprecjePct, 1) + ' %', f(k.prej.odklon, 3) + ' / ' + f(k.potem.odklon, 3), (k.prej.cistLeteci ? 'da' : 'ne') + ' / ' + (k.potem.cistLeteci ? 'da' : 'ne')].join(' | ') + ' |'); }
}
console.log(out.join('\n'));
