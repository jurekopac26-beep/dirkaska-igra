// P23: a big knock on an end of a car (PANE.lamp mean ones or more) breaks that end's own glass (the windscreen, the rear window) and the lamp
// on the side struck, at the first one already; the next one on the other side breaks the other lamp. Every vehicle with glass, the same for
// the player and a rival (one core). Small knocks as ever: one lamp of that end, no second one.
//   node tests/luci-stekla.test.js
// @run 10 s
// @run with ^js/core\.js$
'use strict';
const { loadCore } = require('./lib/core.js');
const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const few = (L) => L.slice(0, 8).join(', ') + (L.length > 8 ? ` … (${L.length})` : '');
const car = (M) => { const c = new C.Car(M, { id: 1, phys: 'cs' }); c.dmgMode = 2; return c; };
const knock = (c, k, u, w) => C.applyDamage(c, k / C.hitsOf(c.m) / (c.m.dmgK || 1), u * c.m.len / 2, w * c.m.wid / 2);
const ALL = C.MODELS.filter(M => C.panesOf(M).length);
const outs = (c) => C.panesOf(c.m).filter((q, i) => c.pane.out[i]), bits = (c) => [0, 1, 2, 3].map(k => c.lightOut[k] ? 1 : 0).join('');

// the end's own glass: a pane of its group, no roof (h)
for (const [name, u, w, g, lamp] of [['rear right', -1, 0.9, 1, 3], ['rear left', -1, -0.9, 1, 2], ['front right', 1, 0.9, 0, 1], ['front left', 1, -0.9, 0, 0]]) {
  const pane = [], lamps = [], far = [], one = [];
  for (const M of ALL) {
    const c = car(M), own = C.panesOf(M).some(q => q.g === g && !q.h); knock(c, 3.5, u, w);
    const o = outs(c); if (!o.length || (own && !o.some(q => q.g === g && !q.h))) pane.push(`${M.id} ${o.map(q => q.id)}`);
    if (!c.lightOut[lamp] || !(c.lamp1 >> lamp & 1)) lamps.push(M.id);
    if (c.lightOut[lamp ^ 1] || c.lightOut[lamp ^ 2] || c.lightOut[lamp ^ 3]) far.push(`${M.id} ${bits(c)}`);
    knock(c, 3.5, u, -w); if (!c.lightOut[lamp ^ 1]) one.push(`${M.id} ${bits(c)}`);
  }
  check(`${name}, the first big knock: that end's own glass is out (${ALL.length} vehicles)`, !pane.length, few(pane));
  check(`${name}: the lamp on that side is out`, !lamps.length, few(lamps));
  check(`${name}: no other lamp is`, !far.length, few(far));
  check(`${name}: the next big one on the other side breaks the other lamp`, !one.length, few(one));
}
{
  const M = C.MODELS.find(m => m.id === 'kaze'), c = car(M); knock(c, 1, -1, 0.9); knock(c, 1, -1, -0.9);
  check('two small knocks on the rear: one lamp, the first one struck', bits(c) === '0001', bits(c));
  const a = car(M), b = car(M); C.PANE.big = Infinity; knock(a, 3.5, -1, 0.9); C.PANE.big = 3; knock(b, 3.5, -1, 0.9);
  check('the panes do not touch the lamps nor the damage', bits(a) === bits(b) && a.dmg === b.dmg && [...a.dz].join() === [...b.dz].join());
}
console.log(`${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
