#!/usr/bin/env node
'use strict';
// Umeritev vzdržljivosti v enem ukazu: požene tools/trki/udarci.js (deset prog, vsi avti) za vsa našteta semena, proge razdeli na štiri procese, udarce
// po avtih sešteje, izpiše, koliko udarcev avti zdržijo proti cilju (hitsOf), povprečen surov udarec vseh avtov in tabelo povprečnih surovih udarcev po
// avtih (js/core.js: klasična fizika HITS.avg in HITS.raw, FIZ=nova pa HITS.avgN in HITS.rawN). Vsaka dirka ima svoje seme, zato je izid enak kot v enem
// procesu. Udarci po semenih nihajo za približno desetino, zato tabela iz vsaj štirih semen, nadzor pa na semenu, ki ga v njej ni; tabela sama udarcev ne
// spremeni (izmerjeno 27. 12. 2026), zato popravek nazaj ni potreben. Eno seme: približno 10 minut na štirih jedrih.
//   FIZ=nova node tools/trki/umeri.js [semena=1,2,3,4] [sekund=120] [avto,…]     (GAME_ROOT=<mapa>: druga kopija igre; CV: različica trkov, privzeto 6)
const { spawn } = require('child_process'), path = require('path');
const { loadCore } = require(path.join(__dirname, '..', '..', 'tests', 'lib', 'core.js'));
const C = loadCore(), SEMENA = (process.argv[2] || '1,2,3,4').split(','), SEKUND = process.argv[3] || '120', AVTI = process.argv[4];
const DELI = ['nring,chapman', 'spa,bathurst', 'montreal,sacalobra,furka', 'killar,koli,zandvoort'];
const pozeni = (seme, proge) => new Promise((ok, ne) => {
  const p = spawn(process.execPath, [path.join(__dirname, 'udarci.js'), proge, SEKUND].concat(AVTI || []),
    { env: Object.assign({ CV: '6' }, process.env, { SEME: seme, IZPIS: 'json' }), stdio: ['ignore', 'pipe', 'inherit'] });
  let s = ''; p.stdout.on('data', (d) => { s += d; });
  p.on('close', (k) => { const v = s.trim().split('\n').pop(); if (k || v[0] !== '{') ne(new Error('seme ' + seme + ', ' + proge + ': izhod ' + k)); else ok(JSON.parse(v)); });
});
const pristej = (o, d) => { for (const id in d) { const p = o[id] || (o[id] = { n: 0, raw: 0, dmg: 0, ev: 0 }); for (const k in p) p[k] += d[id][k]; } };
const oceni = (ime, o) => {
  const M = C.MODELS.filter((m) => o[m.id] && o[m.id].dmg > 0), h = (m) => o[m.id].n / o[m.id].dmg, r = (m) => h(m) / C.hitsOf(m);
  const vs = (k) => M.reduce((s, m) => s + o[m.id][k], 0), pov = (f) => M.reduce((s, m) => s + f(m), 0) / M.length, po = M.slice().sort((a, b) => r(a) - r(b)), kaj = (m) => m.id + ' ' + h(m).toFixed(0) + '/' + C.hitsOf(m).toFixed(0);
  console.log(ime + ': avtov ' + M.length + ', udarcev ' + vs('n') + ' (povprečen surov ' + (vs('raw') / vs('n') * 100).toFixed(2) + ' %), zdržijo ' + pov(h).toFixed(1) + ' (cilj ' + pov(C.hitsOf).toFixed(1) + '), proti cilju × ' + pov(r).toFixed(3)
    + '; najmanj ' + po.slice(0, 3).map(kaj).join(', ') + '; največ ' + po.slice(-3).map(kaj).join(', '));
};
(async () => {
  const vsi = {};
  for (const seme of SEMENA) { const o = {}; for (const d of await Promise.all(DELI.map((p) => pozeni(seme, p)))) pristej(o, d); oceni('seme ' + seme, o); pristej(vsi, o); }
  if (SEMENA.length > 1) oceni('skupaj', vsi);
  console.log('tabela: { ' + C.MODELS.filter((m) => vsi[m.id] && vsi[m.id].n).map((m) => m.id + ': ' + (vsi[m.id].raw / vsi[m.id].n).toFixed(4)).join(', ') + ' }');
})().catch((e) => { console.error(e.message); process.exit(1); });
