// Poškodbe, paket P1.12 (docs/realizem/paket-p.md), the part of the collisions' stage M2 (tools/trki/m1-razrez.md): the count of
// Math.random draws in a crash scene (as on 92e4932ed, main without the package) and the settings (js/game.js, index.html: Podrobnosti poškodb,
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

// ---- 6. Math.random in a crash scene: as many draws as on main without the package (92e4932ed) at Izklop and Samo videz ----
{
  // the player at the back of ten on Spa, full throttle into the field; the draws of Math.random counted (the race's own numbers:
  // Race.rnd, not counted). On 92e4932ed (the core of the traffic, #1932, moved the scene of 205f89b2: one car hurt of three): SOKOL, seed 11, 20 s
  // 1582 / 1582 with three cars hurt (seed 7, as many draws, until 28. 12. 2026, the user, question 774: a rival that lifts off when thrown toward the edge, AIE, left it
  // two cars hurt); KAZE, seed 2, 12 s 942 / 947 (Izklop / Samo videz)
  const draws = (mid, mode, seed, T) => { const orig = Math.random; let cnt = 0; try { Math.random = seeded(7);
    const r = new C.Race(SPA, { numAI: 9, playerGrid: 10, laps: 2, playerModel: MOD(mid), assist: 2, seed, difficulty: 1, damage: mode }); r.start(); const P = r.player;
    for (let k = 1; k <= Math.round(T / DT); k++) { const s = seeded(1000 + k); Math.random = () => { cnt++; return s(); }; C.aiControl(P, r, DT); P.inThr = 1; P.inBrk = 0; r.step(DT); }
    return { cnt, hurt: r.cars.filter(c => c.dmg > 0.1).length }; } finally { Math.random = orig; } };
  const got = [draws('sokol', 0, 11, 20), draws('sokol', 1, 11, 20), draws('kaze', 0, 2, 12), draws('kaze', 1, 2, 12)], want = [1582, 1582, 942, 947];
  check('Math.random in a crash scene (ten cars on Spa, the player into the field): as many draws as without the package at Izklop and Samo videz', got.every((g, i) => g.cnt === want[i]) && got[1].hurt >= 3,
    got.map((g, i) => `${g.cnt}/${want[i]}`).join(', ') + `; cars hurt at Samo videz: ${got[1].hurt}`);
}

// ---- 7. the settings: Podrobnosti poškodb (js/game.js, index.html) ----
{
  const G = fs.readFileSync(path.join(ROOT, 'js', 'game.js'), 'utf8'), H = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const X = ['xBody', 'xPaint', 'xRoll', 'xBump', 'xAi', 'xParts', 'xDrag', 'xDust', 'xShake'];
  const mig = (G.match(/tdgp-defaults-v7'\)\) \{([^}]*)\}/) || [])[1] || '';
  check('the defaults: Podrobnosti poškodb Podrobne (DEF.dmgDet 1, so also without storage; set once by tdgp-defaults-v7 too), the Preizkus rows of Razbijanje back to 0 there', /const DEF = \{[^}]*\bdmgDet: 1\b/.test(G) && /S\.dmgDet = 1/.test(mig) && X.every(k => mig.includes(`'${k}'`)) && /S\[k\] = 0/.test(mig), mig.slice(0, 80));
  const xd = /const xd = \+S\.dmgDet && \+S\.damage > 0 \? 1 : 0/.test(G) && ['body', 'paint', 'parts', 'drag', 'dust'].every(k => new RegExp(k + ': \\+S\\.x' + k[0].toUpperCase() + k.slice(1) + ' \\|\\| xd').test(G)) && !/\bglass: \+S\./.test(G);
  check('applySettings: Podrobne turns on the five looks of Razbijanje (body, paint, parts, drag, dust) only with damage on, no glass switch (one rule for the glass, XC.pane); the physics stay the rows\' own', xd);
  const xp = (G.match(/const xPhys = \(net\) => ([^;]*);/) || [])[1] || '';
  check('xPhys: online only net: 1 (none of the rows, no pull after a knock: both phones drive the same); the broken glass laid in a local race (glass 1), its grip only at Vklop (Core)', /^net \? \{ net: 1 \} :/.test(xp) && /glass: 1/.test(xp), xp);
  const row = (k) => (H.match(new RegExp('<div class="row"([^>]*)>(?:(?!<div class="row").)*data-set="' + k + '"', 's')) || [])[1];
  const det = row('dmgDet');
  check('index.html: the row Podrobnosti poškodb (Preproste / Podrobne) shown; the rows of Razbijanje hidden, none for the glass', det != null && !/\bhidden\b/.test(det) && /data-set="dmgDet"><button data-v="0">Preproste<\/button><button data-v="1">Podrobne/.test(H) && X.every(k => /\bhidden\b/.test(row(k) || 'none') || !H.includes(`data-set="${k}"`)) && !H.includes('data-set="xGlass"'),
    X.filter(k => H.includes(`data-set="${k}"`) && !/\bhidden\b/.test(row(k) || '')).join(','));
}

// ---- 8. the pieces on the road (js/render.js): as big and as many as on main (the user's of 23. 12. 2026, steklo-drobci-1595-2312: 10-25 cm, not 1-3) ----
{
  const J = fs.readFileSync(path.join(ROOT, 'js', 'render.js'), 'utf8'), at = J.indexOf('function xShardsMake()'), m = /new THREE\.Float32BufferAttribute\(\[([^\]]+)\], 3\)/.exec(J.slice(at)), p = m ? m[1].split(',').map(Number) : [];
  const side = (a, b) => Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 2] - p[b * 3 + 2]), L = p.length === 9 ? [side(0, 1), side(1, 2), side(2, 0)] : [];
  check('a piece of glass or paint on the road: every side 10-25 cm', at > 0 && L.length === 3 && L.every(q => q > 0.1 && q < 0.25), L.map(q => q.toFixed(3)).join(', '));
  const num = [...J.matchAll(/(?<!function )\bxShards\((.+?), wx \+/g)].map(q => q[1]).sort();
  check('how many: a lamp 12, a pane 6 + 30 df, an older body\'s side pane 36 (K1627), a mirror 3 + 8 df, the paint 4 + 40 of the blow, a bus\'s windscreen and tail window 15 at each of three places, the cab\'s side window 30, a passengers\' window 20 (xGlassFall: n); no black plastic', num.join(' | ') === ['12', '36', 'Math.round(3 + 8 * df)', 'Math.round(4 + d.amt * 40)', 'Math.round(6 + 30 * df)', 'n'].join(' | ') && [...J.matchAll(/(?<!function )\bxGlassFall\(([^,]+),/g)].map(q => q[1]).join('|') === 'e ? 15 : k < RD_WR ? 30 : 20', num.join(' | '));
}

console.log(`\n${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
