// The species of the plants (js/data/vrste.js, js/world-vrste.js) are chosen by the model a track's builder draws (its triangles and
// vertices), so a changed model could silently get another species, or none. Every real track's world is built here and each model's
// species is compared with the list in tests/podatki/vrste.json:
// 1. a model that is not on the list, or has another species there: fails; choose in js/data/vrste.js (a species, or null = stays as it is),
//    look at the pictures, then write the list anew: node tests/vrste.test.js --zapisi [id,id] (only the tracks named, the others stay)
// 2. an entry of a track in js/data/vrste.js that no model of the track has any more (the model has changed): fails too
// 3. the lookup itself: a vertex or two more or fewer (browsers merge vertices a little differently) still finds the entry
// In four parts (29. 12. 2026: whole it took ~800 s on a busy machine): every fourth track here, the others in vrste-2.test.js .. vrste-4.test.js
// (VRSTE_DEL=2 .. 4, tests/lib/vrste-deli.js; shards.test.js: every track in exactly one); 2 and 3 of the list above and the lookup in the first.
//   VRSTE_DEL=vse node tests/vrste.test.js         every track; so do --zapisi and PROGE=izoard,lusail (only these)
//   VRSTE_OTROK=2 node tests/vrste.test.js         so many worlds at once (child processes; 4, fewer when tests/run.js runs tests side by side)
// @run 200 s
// @run with ^js/data/vrste\.js$
// @run with ^js/world-vrste(-liki)?\.js$
// @run with ^js/world-rastje\.js$
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');
const { DELI, mojDel } = require('./lib/vrste-deli.js');
const SEZNAM = path.join(__dirname, 'podatki', 'vrste.json');

if (process.argv[2] === '--otrok') {   // (a child: builds the worlds it is told, one by one; one line of JSON each)
  const C = require('./lib/core.js').loadCore(), { buildWorld } = require('./lib/svet.js');
  const naslednja = (id) => {
    let r; try { const { ctx } = buildWorld(C, id, { tier: 1, podatki: true }), V = ctx.VRSTE_DATA, z = {};
      // (the vertices are left out of the list: they differ by one or two between engines, js/world-vrste.js, zapis)
      for (const p of ctx.World.vrste.popis()) { const f = p.znak.split('v')[0], a = z[f] = z[f] || []; if (!a.includes(p.vrsta)) a.push(p.vrsta); }
      for (const f in z) z[f].sort(); r = { id, z, mrtvi: Object.keys((V.proge || {})[id] || {}).filter(k => !(k.split('v')[0] in z)), znaki: ctx.World.vrste.popis().map(p => p.znak) };
    } catch (e) { r = { id, napaka: String(e && e.stack || e).split('\n').slice(0, 3).join(' ') }; }
    process.send(r);
  };
  process.on('message', (m) => m ? naslednja(m) : process.exit(0)); process.send({});
  return;
}

let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const C = require('./lib/core.js').loadCore(), { trackIds } = require('./lib/sim.js');
const kam = process.argv.indexOf('--zapisi'), pisi = kam > 0, le = pisi && process.argv[kam + 1] ? process.argv[kam + 1].split(',') : null;
const PROGE = !!(process.env.PROGE || '').trim(), DEL = process.env.VRSTE_DEL || (pisi || PROGE ? 'vse' : '1');
if (DEL !== 'vse' && !(/^\d+$/.test(DEL) && +DEL >= 1 && +DEL <= DELI)) throw new Error(`VRSTE_DEL=${DEL}: 1 … ${DELI} or vse`);   // (no such part: no track would be checked)
const vse = trackIds(C), ids = (DEL === 'vse' || PROGE && +DEL === 1 ? vse : mojDel(vse, +DEL)).filter(id => !le || le.includes(id)), R = {};   // (PROGE: all in the first part)
if (PROGE && +DEL > 1) { console.log(`OK   part ${DEL}: PROGE, its tracks are in vrste.test.js`); process.exit(0); }
if (!ids.length) { console.log('FAIL no track to check: ' + (le || PROGE || `VRSTE_DEL=${DEL}`)); process.exit(1); }   // (no worker would start and nothing would be checked)
const stari = fs.existsSync(SEZNAM) ? JSON.parse(fs.readFileSync(SEZNAM, 'utf8')) : {}, J = JSON.stringify;

const vrsta = [...ids], otroci = Math.min(+process.env.VRSTE_OTROK || 4, Math.max(1, os.cpus().length), ids.length);
let zivi = otroci;
for (let k = 0; k < otroci; k++) {
  const p = spawn(process.execPath, [__filename, '--otrok'], { stdio: ['ignore', 'ignore', 'inherit', 'ipc'] }); let v = null;
  p.on('message', (r) => { if (r.id) R[r.id] = r; v = vrsta.shift() || null; p.send(v); });
  p.on('exit', () => { if (v && !R[v]) R[v] = { id: v, napaka: 'the process ended while it built this world' }; if (!--zivi) konec(); });
}

function konec() {
  for (const id of ids) {
    const r = R[id]; if (!r || r.napaka) { check(id, false, r ? r.napaka : 'not built'); continue; }
    if (pisi) stari[id] = r.z;
    const s = stari[id], q = [];
    if (!s) q.push('not on the list (tests/podatki/vrste.json)');
    else {
      for (const f in r.z) if (!(f in s)) q.push(`${f}: a new model, now ${r.z[f].map(v => v || 'as it was').join('/')}`); else if (J(s[f]) !== J(r.z[f])) q.push(`${f}: ${s[f].map(v => v || 'as it was').join('/')} on the list, now ${r.z[f].map(v => v || 'as it was').join('/')}`);
      for (const f in s) if (!(f in r.z)) q.push(`${f}: no such model any more`);
    }
    if (r.mrtvi.length) q.push(`js/data/vrste.js has ${r.mrtvi.join(', ')}, no model of the track`);
    check(`${id}: the species of its ${Object.keys(r.z).length} plant models`, !q.length, q.join('; '));
  }
  if (pisi) { const o = Object.keys(stari).sort(); fs.writeFileSync(SEZNAM, '{\n' + o.map(id => `  ${J(id)}: ${J(stari[id])}`).join(',\n') + '\n}\n'); console.log(`written: ${ids.length} tracks`); }
  else if (!PROGE && !(+DEL > 1)) { const odvec = Object.keys(stari).filter(id => !vse.includes(id)); check('no track on the list that the game does not have', !odvec.length, odvec.join(', ')); }
  if (+DEL > 1) return izid();
  // 3. the lookup, from the source
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-vrste.js'), 'utf8'), m = /\n( {2}function zapis\([\s\S]*?\n {2}\})\n/.exec(src), zapis = m && new Function(m[1] + '; return zapis;')();
  const o = { f44v46: 1, f44v90: 1, f180v394: 1 };
  check('the lookup: the same model with a vertex or two more or fewer, never another model', !!zapis && zapis(o, 'f44v46') === 'f44v46' && zapis(o, 'f44v44') === 'f44v46' && zapis(o, 'f180v392') === 'f180v394' && zapis(o, 'f44v60') === null && zapis(o, 'f45v46') === null);
  izid();
}
function izid() { console.log(`${n - bad}/${n}`); process.exit(bad ? 1 : 0); }
