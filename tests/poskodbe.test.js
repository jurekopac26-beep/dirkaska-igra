// Poškodbe, paket P1.12 (docs/realizem/paket-p.md), the part of the collisions' stage M2 (tools/trki/m1-razrez.md): the count of
// Math.random draws in a crash scene (as on 205f89b2, before the package) and the settings (js/game.js, index.html: Podrobnosti poškodb,
// the glass on the road in a local race). The sections keep the numbers they have in the whole test: 1 to 5 (damage only for show drives
// as the whole car, the table K, the engine, the wing, a cut tyre) and 8 (the doors) come with the stages of their themes.
//   node tests/poskodbe.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { loadCore, ROOT } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const SPA = new C.Track(C.TRACKS.find(d => d.id === 'spa'));
const ALL = C.MODELS.map(m => m.id), MOD = (id) => C.MODELS.find(m => m.id === id);

// ---- 6. Math.random in a crash scene: as many draws as before the package (205f89b2) at Izklop and Samo videz ----
{
  // the player at the back of ten on Spa, full throttle into the field for 12 s; the draws of Math.random counted (the race's own numbers:
  // Race.rnd, not counted). On 205f89b2: SOKOL 940 / 991, KAZE 940 / 945 (Izklop / Samo videz)
  const draws = (mid, mode) => { const orig = Math.random; let cnt = 0; try { Math.random = seeded(7);
    const r = new C.Race(SPA, { numAI: 9, playerGrid: 10, laps: 2, playerModel: MOD(mid), assist: 2, seed: 9, difficulty: 1, damage: mode }); r.start(); const P = r.player;
    for (let k = 1; k <= Math.round(12 / DT); k++) { const s = seeded(1000 + k); Math.random = () => { cnt++; return s(); }; C.aiControl(P, r, DT); P.inThr = 1; P.inBrk = 0; r.step(DT); }
    return { cnt, hurt: r.cars.filter(c => c.dmg > 0.1).length }; } finally { Math.random = orig; } };
  const got = [draws('sokol', 0), draws('sokol', 1), draws('kaze', 0), draws('kaze', 1)], want = [940, 991, 940, 945];
  check('Math.random in a crash scene (ten cars on Spa, the player into the field): as many draws as before the package at Izklop and Samo videz', got.every((g, i) => g.cnt === want[i]) && got[1].hurt >= 3,
    got.map((g, i) => `${g.cnt}/${want[i]}`).join(', ') + `; cars hurt at Samo videz: ${got[1].hurt}`);
}

// ---- 7. the settings: Podrobnosti poškodb (js/game.js, index.html) ----
{
  const G = fs.readFileSync(path.join(ROOT, 'js', 'game.js'), 'utf8'), H = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const X = ['xBody', 'xGlass', 'xPaint', 'xRoll', 'xBump', 'xAi', 'xParts', 'xDrag', 'xDust', 'xShake'];
  const mig = (G.match(/tdgp-defaults-v7'\)\) \{([^}]*)\}/) || [])[1] || '';
  check('the defaults: Podrobnosti poškodb Podrobne (DEF.dmgDet 1, so also without storage; set once by tdgp-defaults-v7 too), the Preizkus rows of Razbijanje back to 0 there', /const DEF = \{[^}]*\bdmgDet: 1\b/.test(G) && /S\.dmgDet = 1/.test(mig) && X.every(k => mig.includes(`'${k}'`)) && /S\[k\] = 0/.test(mig), mig.slice(0, 80));
  const xd = /const xd = \+S\.dmgDet && \+S\.damage > 0 \? 1 : 0/.test(G) && ['body', 'glass', 'paint', 'parts', 'drag', 'dust'].every(k => new RegExp(k + ': \\+S\\.x' + k[0].toUpperCase() + k.slice(1) + ' \\|\\| xd').test(G));
  check('applySettings: Podrobne turns on the six looks of Razbijanje (body, glass, paint, parts, drag, dust) only with damage on; the physics stay the rows\' own', xd);
  const xp = (G.match(/const xPhys = \(net\) => ([^;]*);/) || [])[1] || '';
  check('xPhys: online {} (none of the rows, both phones drive the same); the broken glass laid in a local race (glass 1), its grip only at Vklop (Core)', /^net \? \{\} :/.test(xp) && /glass: 1/.test(xp), xp);
  const row = (k) => (H.match(new RegExp('<div class="row"([^>]*)>(?:(?!<div class="row").)*data-set="' + k + '"', 's')) || [])[1];
  const det = row('dmgDet');
  check('index.html: the row Podrobnosti poškodb (Preproste / Podrobne) shown; the ten rows of Razbijanje hidden', det != null && !/\bhidden\b/.test(det) && /data-set="dmgDet"><button data-v="0">Preproste<\/button><button data-v="1">Podrobne/.test(H) && X.every(k => /\bhidden\b/.test(row(k) || 'none') || !H.includes(`data-set="${k}"`)),
    X.filter(k => H.includes(`data-set="${k}"`) && !/\bhidden\b/.test(row(k) || '')).join(','));
}

console.log(`\n${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
