// Šipe vseh vozil (#2098 K103; the user's: »ob prvem večjem trku poči vsaj ena šipa, ob vsakem naslednjem večjem trku še ena; vse šipe
// vozila so razbite, preden je vozilo uničeno in ni več vozno«). The core's panes (js/core.js PANE, paneStep; a vehicle's own list, its
// def's `sipe`, model.panes; without one the four old groups) over every model the game has, the cars and the traffic's:
//   1. every vehicle has a pane or more, a described one a valid list;
//   2. a row of big knocks: the first breaks a pane, each next one exactly one more, all of them out before the vehicle is a wreck
//      (96 %; the traffic's 75 %) and before a wheel is off; small knocks alone and one huge blow: all out before the wreck too;
//   3. THE LOOKS ONLY: the same knocks and the same race with the panes switched off give the same damage, zones, corners, lost parts,
//      old window groups, the same count of knocks to the wreck and the same race, to the last bit. SIPE_BASE=<another copy of the game,
//      one from before the panes> compares with that copy's core too (the proof before / after):
//        git worktree add /tmp/prej 1e72718 && SIPE_BASE=/tmp/prej node tests/sipe-vsa-vozila.test.js
//   10. K1594: every real touch (from PANE.v m/s) breaks a pane on the side struck, nose to tail both cars' at the first one, a rub none (paneHit)
//   7. K209: the ORKAN's two mirrors; 9. K225b: the traffic's bus, semi and box truck on the road (Traffic._dent)
//   8. K219: the vehicles with no glass at all (an empty list): no pane, no glass on the garage's list; all the others as before, to the last bit
//   node tests/sipe-vsa-vozila.test.js
// @run 90 s
// @run with ^js/(cars|promet)/
'use strict';
const { loadCore } = require('./lib/core.js');
const { seeded, DT, makeRace, stepRace, raceState, SETUPS } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const ALL = C.MODELS.concat(C.PROMET || []), few = (L) => L.slice(0, 8).join(', ') + (L.length > 8 ? ` … (${L.length})` : '');
const car = (K, M) => { const c = new K.Car(M, { id: 1, phys: 'cs' }); c.dmgMode = 2; return c; };
const out = (c) => c.pane.out.reduce((s, v) => s + (v ? 1 : 0), 0);
const wheelOff = (c) => ['wheelFL', 'wheelFR', 'wheelRL', 'wheelRR'].some(w => c.lost[w]);
const WRECK = 0.96, PM_WRECK = 0.75;
// the vehicles with no glass at all (#2098 K219: an empty list, sipe: []; part 8) and all the others (GLASS: the rules of the panes are theirs)
const BREZ = ['hudournik', 'mravlja', 'srsen']   // (the ORKAN is not one of them: its two mirrors' glass, K209)
 , GLASS = ALL.filter(M => C.panesOf(M).length > 0);
// a knock of k mean ones of that model at (u, w), fractions of its half length and half width (applyDamage multiplies by the model's dmgK)
// a big knock on an end takes that end's own glass first (P23): how much farther the others count, u and w the blow in half lengths and widths
const endOwn = (q, u, w) => Math.abs(u) >= Math.abs(w) && (q.g !== (u >= 0 ? 0 : 1) || q.h) ? 9 : 0;
const knock = (K, c, k, u, w) => K.applyDamage(c, k / K.hitsOf(c.m) / (c.m.dmgK || 1), u * c.m.len / 2, w * c.m.wid / 2);
// where the knocks land: around the body, the same for every model
const spots = (seed, m) => { const r = seeded(seed), L = []; for (let i = 0; i < m; i++) { const a = r() * Math.PI * 2; L.push([Math.cos(a) * 0.95, Math.sin(a) * 0.95]); } return L; };

// 1. the lists
{
  check(`the core has ${C.MODELS.length} cars and ${(C.PROMET || []).length} vehicles of the traffic, none skipped`, C.MODELS.length >= 60 && !(C.DEFS_SKIPPED || []).length, JSON.stringify(C.DEFS_SKIPPED || []).slice(0, 200));
  const none = ALL.filter(M => !(C.panesOf(M).length >= 1)).map(M => M.id).sort();
  check(`all ${ALL.length} vehicles have a pane or more, but the ${BREZ.length} with no glass at all (${BREZ.join(', ')})`, none.join() === BREZ.join(), few(none));
  const KEYS = ['W', 'R', 'DL', 'DR', 'QL', 'QR', 'EL', 'ER', 'S', 'RL', 'RR'];   // (EL, ER: a rear door's own glass, the Predsednik's; S: a glass roof, the ELEKTRICNI's; RL, RR: twin rear doors' two windows, the NOSOROG MT's)
  const wrong = ALL.filter(M => { const L = C.panesOf(M); return L.length > 24 || L.some(q => typeof q.id !== 'string' || [0, 1, 2, 3].indexOf(q.g) < 0 || !(Math.abs(q.lx) <= 1) || !(Math.abs(q.lz) <= 1.2) || (q.k != null && KEYS.indexOf(q.k) < 0)) || new Set(L.map(q => q.id)).size !== L.length; }).map(M => M.id);
  check('every list: at most 24 panes, each its own id, a group 0..3 and a place on the body', !wrong.length, few(wrong));
  const own = ALL.filter(M => M.panes).map(M => M.id), KO = C.MODELS.find(M => M.id === 'kolibri');
  check('the Kolibri names its six panes (the pattern), every group has one', !!KO && !!KO.panes && KO.panes.length === 6 && [0, 1, 2, 3].every(g => KO.panes.some(q => q.g === g)), 'described: ' + few(own));
  const plain = C.MODELS.find(M => !M.panes);
  check('a vehicle without a list: the four old groups, one pane each', !plain || (C.panesOf(plain).length === 4 && C.panesOf(plain).map(q => q.g).join('') === '0123'), plain ? plain.id : 'every model has a list');
  const c = car(C, KO || C.MODELS[0]);
  check('a new car: all panes whole, no big knock counted', out(c) === 0 && c.pane.n === 0 && c.pane.out.length === C.panesOf(c.m).length);
}

// 1b. the cars of #2098 K133 (their glass counted on their own bodies: six panes, or four where the body has no window behind the doors),
// each pane a picture of its own (k), the left the mirror of the right; the order by where the blow lands
{
  const K133 = { panter: 6, perun: 4, skorpijon: 6, modras: 6, gozdar: 4, gams: 6, jelen: 6, zmaj: 6, vran: 6, miska: 6, lev: 6, los4x4: 6, mamut: 6, predsednik: 8 };   // (the Predsednik's eight, the user's, 24. 12. 2026: its fixed middle windows and its rear doors' glass panes of their own)
  const list = [], mirror = [], dir = [], side = [], rowN = [];
  for (const id in K133) {
    const M = C.MODELS.find(m => m.id === id), PL = M && M.panes, N = K133[id];
    if (!PL || PL.length !== N || PL.map(q => q.id).join(' ') !== (N === 8 ? 'W R DL DR QL QR EL ER' : N === 6 ? 'W R DL DR QL QR' : 'W R DL DR') || PL.some(q => q.k !== q.id) || PL.some(q => q.g !== ({ W: 0, R: 1 })[q.id] && q.g !== (q.id[1] === 'L' ? 2 : 3))) { list.push(id); continue; }
    const by = (k) => PL.find(q => q.id === k);
    if (by('W').lz !== 0 || by('R').lz !== 0 || !(by('W').lx > by('R').lx) || ['D', 'Q', 'E'].some(a => by(a + 'L') && (by(a + 'L').lx !== by(a + 'R').lx || by(a + 'L').lz !== -1 || by(a + 'R').lz !== 1)) || (by('QL') && !(by('QL').lx < by('DL').lx) && id !== 'skorpijon')) mirror.push(id);
    // (one big knock on a whole car: the pane that goes)
    const one = (u, w) => { const c = car(C, M); knock(C, c, C.PANE.big + 0.2, u, w); return PL[c.pane.out.indexOf(1)].id; };
    const got = [one(1, 0), one(-1, 0), one(by('DL').lx, -1), one(by('DR').lx, 1)].concat(N >= 6 ? [one(by('QL').lx, -1), one(by('QR').lx, 1)] : [], N === 8 ? [one(by('EL').lx, -1), one(by('ER').lx, 1)] : []).join(' ');
    if (got !== PL.map(q => q.id).join(' ')) dir.push(id + ': ' + got);
    // (knock after knock on the left flank: the left panes first, the right ones last; on the nose: the windscreen first, every pane out with the
    // N-th knock, the car not a wreck, its wheels on)
    const c = car(C, M), seq = []; for (let k = 0; k < N; k++) { const o0 = c.pane.out.slice(); knock(C, c, C.PANE.big + 0.2, 0, -1); seq.push(PL[c.pane.out.findIndex((v, i) => v && !o0[i])].id); }
    const nL = N === 8 ? 3 : N === 6 ? 2 : 1; if (seq.slice(0, nL).some(k => k[1] !== 'L') || seq.slice(N - nL).some(k => k[1] !== 'R') || new Set(seq).size !== N) side.push(id + ': ' + seq.join(' '));
    const d = car(C, M); let first = ''; for (let k = 0; k < N; k++) { knock(C, d, C.PANE.big + 0.2, 1, 0); if (!k) first = PL[d.pane.out.indexOf(1)].id; if (out(d) !== k + 1) first = 'count'; }
    if (first !== 'W' || out(d) !== N || d.dmg >= PM_WRECK || wheelOff(d)) rowN.push(`${id} ${first} ${out(d)}/${N} at ${(d.dmg * 100).toFixed(0)} %`);
  }
  check(`K133, ${Object.keys(K133).length} cars: each names its panes (six, four with no window behind the doors, the Predsednik's eight), each pane its own picture and group`, !list.length, few(list));
  check('K133: the windscreen ahead of the rear window, the left panes the mirror of the right', !mirror.length, few(mirror));
  check('K133: a blow on the nose the windscreen, on the tail the rear window, at a side pane that pane', !dir.length, few(dir));
  check('K133: knocks on the left flank break the left panes first and the right ones last, each pane once', !side.length, few(side));
  check('K133: knocks on the nose: the windscreen first, one pane a knock, all out with as many knocks as panes, the car not a wreck', !rowN.length, few(rowN));
}

// 2. the knocks
{
  const BIG = C.PANE.big + 0.2, S = spots(5, 400);
  const first = [], step = [], late = [], cnt = [];
  for (const M of GLASS) {
    const c = car(C, M), N = C.panesOf(M).length; let k = 0, ok = true;
    while (out(c) < N && k < 400) {
      const o0 = out(c); knock(C, c, BIG, S[k][0], S[k][1]); k++;
      if (k === 1 && out(c) < 1) first.push(M.id);
      if (out(c) !== o0 + 1 && !wheelOff(c) && !c.winOut.some(v => v)) ok = false;   // (exactly one more a big knock, while nothing of the old rules has broken a group)
    }
    if (!ok) step.push(M.id);
    if (out(c) < N || c.dmg >= Math.min(WRECK, PM_WRECK)) late.push(`${M.id} ${out(c)}/${N} at ${(c.dmg * 100).toFixed(0)} %`);
    if (c.pane.n !== k) cnt.push(M.id);
  }
  check(`all ${GLASS.length}: the first big knock (${BIG.toFixed(1)} mean ones) breaks a pane`, !first.length, few(first));
  check('each next big knock: exactly one pane more', !step.length, few(step));
  check('every pane is out before the vehicle is a wreck (below 75 % of the damage)', !late.length, few(late));
  check('the big knocks are counted (pane.n)', !cnt.length, few(cnt));

  // the nearest pane first: a blow at the nose the windscreen's group, at the tail the rear one's, at a side that side's
  const near = [];
  for (const M of GLASS) for (const [u, w, g] of [[1, 0, 0], [-1, 0, 1], [0, -1, 2], [0, 1, 3]]) {
    const PL = C.panesOf(M); if (!PL.some(q => q.g === g)) continue;
    const c = car(C, M); knock(C, c, BIG, u, w); const i = c.pane.out.indexOf(1);
    const e = (q) => Math.hypot(q.lx - u, q.lz - w), best = Math.min(...PL.map(e));
    if (i < 0 || e(PL[i]) > best + 1e-9) near.push(M.id + '/' + g);
  }
  check('the pane nearest to the blow goes first', !near.length, few(near));

  // small knocks alone: none till 30 % of the damage (PANE.from), one by one from there, all out before the wreck; never one whole again
  const early = [], lateS = [], back = [];
  for (const M of GLASS) {
    const c = car(C, M), N = C.panesOf(M).length, S2 = spots(9, 2000); let k = 0, o = 0, at = -1;
    while (c.dmg < PM_WRECK - 0.02 && k < 2000 && !wheelOff(c)) {
      knock(C, c, 0.5, S2[k][0], S2[k][1]); k++; const o1 = out(c);
      if (o1 < o) back.push(M.id); if (o1 > 0 && at < 0) at = c.dmg; o = o1;
    }
    if (c.pane.n) back.push(M.id + ' counted a small knock');
    if (at >= 0 && at < 0.3 && !c.winOut.some(v => v)) early.push(`${M.id} at ${(at * 100).toFixed(0)} %`);
    if (o < N) lateS.push(`${M.id} ${o}/${N} at ${(c.dmg * 100).toFixed(0)} %`);
  }
  check('small knocks alone: no pane before the old rules or 30 % of the damage break one', !early.length, few(early));
  check('small knocks alone: every pane is out before the wreck', !lateS.length, few(lateS));
  check('a broken pane stays broken, a small knock is not counted as a big one', !back.length, few(back));

  // one huge blow, a wheel torn off, the wear a car starts with
  const huge = GLASS.filter(M => { const c = car(C, M); C.applyDamage(c, 1 / (M.dmgK || 1), M.len / 2, 0); return out(c) < C.panesOf(M).length; }).map(M => M.id);
  check('one blow that wrecks the vehicle: every pane out with it', !huge.length, few(huge));
  const wh = GLASS.filter(M => { const P = C.partsOf(M); if (!P || !P.wheelFL) return false; const c = car(C, M); C.detachPart(c, 'wheelFL', P.wheelFL); return out(c) < C.panesOf(M).length; }).map(M => M.id);
  check('a wheel torn off (the end of the race): every pane out with it', !wh.length, few(wh));
  const wear = GLASS.filter(M => { const c = car(C, M); C.applyDamage(c, 0.5 / (M.dmgK || 1)); return c.dmg > 0.5 + 1e-9 ? false : out(c) > c.winOut.filter(v => v).length * 6 || c.pane.n > 0 || (out(c) > 0 && !c.winOut.some(v => v)); }).map(M => M.id);
  check('the wear spread over the body (no blow), up to a half: no pane by it, no big knock counted', !wear.length, few(wear));
  // the user's, 24. 12. 2026 (#2098, 8018473883): »šipe = vse razbite en udarec pred uničenjem (ne z istim udarcem)«: equal blows, hard (10
  // mean knocks) and very hard (25, about a quarter of the vehicle at once), all on the nose or round the body, until the vehicle is ended (a
  // wheel off or the traffic's wreck, 75 %): before the blow that ends it no pane is whole (PANE.end)
  const same = [];
  for (const M of GLASS) for (const k of [10, 25]) for (const aim of ['nose', 'round']) {
    const c = car(C, M), N = C.panesOf(M).length, S = spots(11, 60); let o0 = 0, i = 0;
    for (; i < 60 && !(wheelOff(c) || c.dmg >= PM_WRECK); i++) { o0 = out(c); if (aim === 'nose') knock(C, c, k, 1, 0); else knock(C, c, k, S[i][0], S[i][1]); }
    if (i > 1 && o0 < N) same.push(`${M.id} ${k} ${aim}: ${o0}/${N} before blow ${i}`);
  }
  check('equal hard and very hard blows to the end: every pane is out a blow before the one that ends the vehicle', !same.length, few(same));
  // the user's, 25. 12. 2026 (#2308, 8071736633): »zadnje šipe ne smejo počiti šele z udarcem, ki vozilo uniči: vse morajo biti razbite vsaj en
  // trk prej«, for UNEQUAL blows too: a row of small, big or hard knocks (0.5, 3.2, 10 mean ones) stopped with one pane or more still whole, then
  // one very hard blow (HARD, a quarter of the vehicle): it must not end the vehicle, not even bring it to where a wheel can come off (70 %);
  // and rows of blows of any strength between a big and a very hard one. Every vehicle, the traffic's van, bus and trucks (PM.GEN) with them
  const HARD = 25, END = 0.7, SHELL = Object.keys(C.PM.GEN).map(p => C.PM.GEN[p]).filter(M => C.panesOf(M).length), EVERY = GLASS.concat(SHELL), un = [], mix = [], AIM = { nose: () => [1, 0], tail: () => [-1, 0], side: () => [0, 1], round: (r) => { const a = r() * Math.PI * 2; return [Math.cos(a) * 0.95, Math.sin(a) * 0.95]; } };
  let ends = 0;
  for (const M of EVERY) {
    const N = C.panesOf(M).length;
    for (const k of [0.5, 3.2, 10]) for (const aim in AIM) {
      const row = (m) => { const c = car(C, M), r = seeded(23); let i = 0; for (; i < m && out(c) < N; i++) knock(C, c, k, ...AIM[aim](r)); return { c, i }; };
      const c = row(row(3000).i - 1).c, o = out(c), d = c.dmg; if (o >= N) { un.push(`${M.id}: the row`); continue; }   // (the row one knock before its last pane)
      knock(C, c, HARD, 1, 0); if (d > 0 && (c.dmg >= END || wheelOff(c))) un.push(`${M.id} ${k} ${aim}: ${o}/${N} at ${(d * 100).toFixed(0)} %, then ${(c.dmg * 100).toFixed(0)} %`);
    }
    for (let s = 0; s < 12; s++) { const c = car(C, M), r = seeded(s * 7 + 3), at = AIM[s % 2 ? 'round' : 'nose']; let o = 0, i = 0;
      for (; i < 90 && c.dmg < END && !wheelOff(c); i++) { o = out(c); knock(C, c, C.PANE.big + r() * (HARD - C.PANE.big), ...at(r)); }
      if (i > 1) { ends++; if (o < N) mix.push(`${M.id} ${o}/${N} before blow ${i}`); } }
  }
  check(`${EVERY.length} vehicles (the traffic's ${SHELL.length} shells with them): while a pane is whole, one very hard blow (${HARD} mean ones) does not end the vehicle`, SHELL.length >= 4 && !un.length, few(un));
  check(`rows of unequal blows (${C.PANE.big} to ${HARD} mean ones), ${ends} vehicles ended: every pane out a blow before the one that ends it`, ends > EVERY.length * 10 && !mix.length, few(mix));
  // (P23: a big knock on an end, its corner too, takes the windscreen or the rear window before the nearer side panes)
  // both of the user's rules at once, knock by knock (#2308, 8076688526: the KOLIBRI's fifth equal knock broke two, tests/browser/crash.test.mjs):
  // a big knock breaks exactly ONE pane more, the nearest whole one, for as long as the knocks still to come are enough. Several at once only
  // with the knock after which the next one like it, or one very hard blow (HARD), could bring it to END: it takes all the rest, there is no
  // other way (the two checks above). A small knock: at most its even share of the rest over the knocks like it still to come up to there.
  // Equal, mixed and random rows on every vehicle; the panes of a group crushed the old way by that very knock (winOut) are not counted
  const one = [], rest = [], share = [], order = [], turns = {}; let nOne = 0, nRest = 0, nSmall = 0;
  const row = (M, tag, k, at) => {
    const PL = C.panesOf(M), N = PL.length, hits = C.hitsOf(M), c = car(C, M);
    for (let i = 0; i < 400 && c.dmg < PM_WRECK; i++) {
      const p0 = c.pane.out.slice(), o0 = out(c), s = k(), a = s / hits, [u, w] = at(); knock(C, c, s, u, w); if (wheelOff(c)) return;   // (a wheel off: every pane with it, the check above)
      const own = PL.map((q, j) => !p0[j] && !c.winOut[q.g]), left = own.filter(Boolean).length, new1 = PL.map((q, j) => j).filter(j => own[j] && c.pane.out[j]), m = new1.length;
      const to = END - Math.max(a, HARD / hits) - c.dmg, say = `${M.id} ${tag}: ${o0} → ${out(c)}/${N} at ${(c.dmg * 100).toFixed(0)} %`;
      if (to < 1e-9) { if (m !== left) rest.push(say); if (m > 1) { nRest++; (turns[tag] = turns[tag] || new Set()).add(M.id); } }
      else if (s < C.PANE.big) { nSmall++; if (m > Math.ceil(left / (1 + Math.ceil(to / a - 1e-6)))) share.push(say); }
      else { nOne += m; if (m !== Math.min(1, left)) one.push(say); const e = (q) => Math.hypot(q.lx - u, q.lz - w, q.h || 0) + endOwn(q, u, w); if (m === 1 && e(PL[new1[0]]) > Math.min(...PL.filter((q, j) => own[j]).map(e)) + 1e-9) order.push(say); }
    }
  };
  for (const M of EVERY) {
    for (const s of [3.2, 5, 8, 10, 15, 20, 25]) for (const aim in AIM) { const r = seeded(31); row(M, String(s), () => s, () => AIM[aim](r)); }
    for (const s of [0.5, 1, 2]) { const r = seeded(37); row(M, String(s), () => s, () => AIM.round(r)); }
    for (let q = 0; q < 8; q++) { const r = seeded(q * 11 + 5), at = AIM[q % 2 ? 'round' : 'nose']; row(M, 'mixed', () => C.PANE.big + r() * (HARD - C.PANE.big), () => at(r)); row(M, 'random', () => 0.5 + r() * (HARD - 0.5), () => AIM.round(r)); }
  }
  check(`equal, mixed and random rows on ${EVERY.length} vehicles: a big knock breaks exactly one pane more while the knocks still to come are enough (${nOne} panes so)`, nOne > EVERY.length * 100 && !one.length, few(one));
  check(`… the nearest whole one to the blow, on an end that end's own glass first (P23)`, nOne > 0 && !order.length, few(order));
  check(`… several at once only with the knock after which the next could end the vehicle, all the rest then (${nRest} times)`, nRest > 0 && !rest.length, few(rest) || 'vehicles by the knocks\' strength: ' + Object.keys(turns).sort((p, q) => p - q || (p < q ? -1 : 1)).map(t => `${t}: ${turns[t].size}`).join(', '));
  check(`… a small knock (${nSmall}): no more than its even share of the rest`, nSmall > EVERY.length * 100 && !share.length, few(share));
  // blows harder than a very hard one too (up to 40 and 60 mean ones; every vehicle its own random rows). What no rule can foresee: a blow harder
  // than HARD and than every one before it. Only such a one may end a vehicle with a pane still whole. Several at once: all the rest, once one
  // more like the hardest so far could end it, or (a blow harder than HARD behind it, past PANE.from) once they are more than the knocks like it still to come
  const surp = [], odd = []; let nLate = 0, nRows = 0;
  EVERY.forEach((M, k) => { const PL = C.panesOf(M), N = PL.length, hits = C.hitsOf(M), h = HARD / hits;
    for (const top of [40, 60]) for (let q = 0; q < 6; q++) {
      const r = seeded((k + 1) * 7919 + q * 104729 + top), at = AIM[q % 2 ? 'round' : 'nose'], c = car(C, M); let S = 0; nRows++;
      for (let i = 0; i < 90; i++) {
        const p0 = c.pane.out.slice(), o0 = out(c), a = (C.PANE.big + r() * (top - C.PANE.big)) / hits, say = () => `${M.id} ${o0} → ${out(c)}/${N} at ${(c.dmg * 100).toFixed(0)} % (a blow of ${(a * hits).toFixed(0)}, before it up to ${(S * hits).toFixed(0)})`;
        knock(C, c, a * hits, ...at(r));
        if (c.dmg >= PM_WRECK || wheelOff(c)) { if (o0 < N) { nLate++; if (!(a > h && a > S)) surp.push(say()); } break; }
        const own = PL.map((v, j) => !p0[j] && !c.winOut[v.g]), left = own.filter(Boolean).length, m = PL.filter((v, j) => own[j] && c.pane.out[j]).length, S0 = S; S = Math.max(S0, a);
        const to = END - Math.max(S, h) - c.dmg, all = to < 1e-9 || S > h + 1e-9 && c.dmg > C.PANE.from + 1e-9 && left > 1 + Math.ceil(to / S - 1e-6);
        if (m !== (all ? left : Math.min(1, left))) odd.push(say());
      }
    } });
  check(`blows up to 40 and 60 mean ones, ${nRows} rows: only one harder than ${HARD} and than every one before it ends a vehicle with a pane still whole (${nLate} rows)`, nRows > EVERY.length * 10 && nLate < nRows / 10 && !surp.length, few(surp));
  check('… one pane more a knock, all the rest at once where the knocks like the hardest so far are too few', !odd.length, few(odd));
  // the browser's crash test's own row (hits of 0.1 again and again on one side), here without the browser
  { const M = C.MODELS.find(m => m.id === 'kolibri'), rows = !M ? [] : [[1, 0], [-1, 0], [0, -1], [0, 1]].map(([u, w]) => { const c = car(C, M), L = []; for (let i = 0; i < 6; i++) { knock(C, c, 0.1 * C.hitsOf(M), u, w); L.push(out(c)); } return L.join(''); });
    check('the KOLIBRI, a tenth of its damage again and again on one side: one pane more each time, all six by the sixth (60 %)', rows.length === 4 && rows.every(L => L === '123456'), rows.join(', ')); }
  // the wear kept for the garage and the next start (wreckOf, wreckWear) carries the panes by their names; the garage's groups (paneG)
  const KO = C.MODELS.find(M => M.id === 'kolibri') || C.MODELS[0], a = car(C, KO); knock(C, a, C.PANE.big + 0.2, 0.05, -1);
  const w = C.wreckOf(a), b = car(C, KO); if (w) C.wreckWear(b, JSON.parse(JSON.stringify(w)));
  check('the kept wear: the pane out by its name, the same pane out on the car that takes it; no old group by it', !!w && Array.isArray(w.po) && w.po.length === 1 && !w.wo.some(v => v) && b.pane.out.join('') === a.pane.out.join('') && !b.winOut.some(v => v), JSON.stringify(w && w.po));
  check('the garage\'s groups (paneG): the group of that pane, no other', C.paneG(a).join('') === [0, 1, 2, 3].map(g => C.panesOf(KO)[a.pane.out.indexOf(1)].g === g ? 1 : 0).join('') && C.paneG(car(C, KO)).join('') === '0000');
  const whole = car(C, KO); knock(C, whole, 0.5, 1, 0);
  check('a car with no pane out: its kept wear has no panes (as before)', !C.wreckOf(whole) || C.wreckOf(whole).po === undefined);
}

// 2b. the traffic's twelve everyday cars (js/cars/promet.js and their -x.js files, #2098 K136): each its own list of six panes (one for each
// pane picture: the windscreen, the rear window, a front door window and the rear side glass a side), in the order they stand along the car;
// the order they break in goes by the blow's direction; all six out after six big knocks, the vehicle far from a wreck. The ELEKTRICNI's
// glass roof is a seventh pane of its own (#2098 K220: S; it broke with the rear window before): the rear window goes alone, the roof after
// the windows nearer to the blow, all seven out after seven big knocks
{
  const ROOF = { pelektricni: 1 }, SIX = 'W0W R1R DL2DL DR3DR QL2QL QR3QR';
  const IDS = ['pmestni', 'pobli', 'pkompaktnix', 'pdruzinski', 'pkompaktni', 'pmalix', 'postri', 'pkupex', 'pterenec', 'pokrogli', 'pelektricni', 'plimuzina'];
  const L = IDS.map(id => C.MODELS.find(M => M.id === id)), BIG = C.PANE.big + 0.2, by = (M) => { const o = {}; for (const q of M.panes) o[q.id] = q; return o; };
  check('the traffic\'s twelve cars are in the game', L.every(Boolean), IDS.filter((id, i) => !L[i]).join(' '));
  const G = L.filter(Boolean);
  const list = G.filter(M => !(M.panes && M.panes.length === (ROOF[M.id] ? 7 : 6) && M.panes.map(q => q.id + q.g + q.k).join(' ') === SIX + (ROOF[M.id] ? ' S1S' : ''))).map(M => M.id);
  check('each of them names its six panes, a pane picture each (a glass roof: a seventh)', !list.length, few(list));
  const ok = G.filter(M => M.panes && M.panes.length === (ROOF[M.id] ? 7 : 6));
  const place = ok.filter(M => { const q = by(M); return !(q.W.lx > q.DL.lx && q.DL.lx > q.QL.lx && q.QL.lx > q.R.lx && q.W.lx > 0 && q.W.lx < 0.6 && q.R.lx < -0.5 && q.W.lz === 0 && q.R.lz === 0 &&
    q.DL.lz === -1 && q.QL.lz === -1 && q.DR.lz === 1 && q.QR.lz === 1 && q.DL.lx === q.DR.lx && q.QL.lx === q.QR.lx); }).map(M => M.id);
  check('their panes stand as on the car: windscreen, front doors, rear side glass, rear window; left and right alike', !place.length, few(place));
  // six big knocks at one place: the order the panes go in
  const order = (M, u, w) => { const c = car(C, M), o = []; for (let k = 0; k < M.panes.length; k++) { knock(C, c, BIG, u, w); const i = c.pane.out.findIndex((v, j) => v && o.indexOf(j) < 0); if (i < 0 || out(c) !== k + 1) return { o: o.map(j => M.panes[j].id).join(' ') + ' ?', c }; o.push(i); } return { o: o.map(j => M.panes[j].id).join(' '), c }; };
  const wrong = [], hurt = [], roof = [];
  for (const M of ok) {
    const T = [[1, 0, /^W D[LR] D[LR] (Q[LR] Q[LR] R|R Q[LR] Q[LR])$/], [-1, 0, /^R Q[LR] Q[LR] (W D[LR] D[LR]|D[LR] D[LR] W)$/], [0.3, -1, /^DL QL (W R|R W) DR QR$/], [0.3, 1, /^DR QR (W R|R W) DL QL$/], [-0.9, -1, /^QL (R DL|DL R) /], [0.9, 1, /^(W DR|DR W) /]];
    for (const [u, w, re] of T) { const r = order(M, u, w), N = M.panes.length; if (!re.test(r.o.replace(/ S\b/, ''))) wrong.push(`${M.id} (${u}, ${w}): ${r.o}`);
      if (ROOF[M.id] && !(w === 0 ? / S$/ : /^[A-Z]+ [A-Z]+ [A-Z]+ [A-Z]+ S /).test(r.o)) roof.push(`${M.id} (${u}, ${w}): ${r.o}`);   // (from the nose or the tail the last; from a side after that side's windows, the windscreen and the rear window)
      if (out(r.c) < N || r.c.dmg >= PM_WRECK || wheelOff(r.c)) hurt.push(`${M.id} (${u}, ${w}): ${out(r.c)}/${N} at ${(r.c.dmg * 100).toFixed(0)} %`); }
  }
  check('the order by the blow: at the nose the windscreen and the front doors first, at the tail the rear window and the rear side glass first, at a side that side first', !wrong.length, few(wrong));
  check('six big knocks (seven with a glass roof): all the panes out, the vehicle still far from a wreck, no wheel off', !hurt.length, few(hurt));
  check('a glass roof: a pane of its own, after the windows nearer to the blow', !roof.length, few(roof));
  { const M = L.find(m => m && m.id === 'pelektricni'), c = M && car(C, M); if (c) knock(C, c, BIG, -1, 0);
    check('the ELEKTRICNI: a blow at the tail breaks the rear window alone, the glass roof whole', !!c && M.panes.filter((q, i) => c.pane.out[i]).map(q => q.id).join(' ') === 'R', c ? JSON.stringify(c.pane.out) : 'no model');
    const bad = C.MODELS.concat(C.PROMET || []).filter(m => m.id !== 'pelektricni' && C.panesOf(m).some(q => q.k === 'S' || q.h != null)).map(m => m.id);
    check('no other vehicle names a glass roof', !bad.length, few(bad)); }
}

// 3. the looks only
// everything the car drives by and the damage shows, after a row of knocks (the panes' own state is not in it)
const state = (c) => JSON.stringify([c.dmg, c.dz, c.cd, c.winOut, c.lightOut, c.roofDmg, Object.keys(c.lost).sort(), c.detach, c.dents.length, c.wreck && c.wreck.wl, c.wreck && c.wreck.nL, c.aeroK, c.glassN, c.lamp1,
  c.kt || null, c.wings || null, c.spare === undefined ? null : c.spare]);
// the same knocks on one core: the state after each tenth, the knocks to the wreck
function row(K, M, seed) {
  const c = car(K, M), r = seeded(seed), L = []; let k = 0;
  while (c.dmg < WRECK && k < 3000) { const a = r() * Math.PI * 2, f = 0.2 + r() * r() * 6; knock(K, c, f, Math.cos(a) * 0.95, Math.sin(a) * 0.95); k++; if (k % 10 === 0) L.push(state(c)); }
  L.push(state(c)); return { k, s: L.join('\n') };
}
function drive(K, tid, secs) {
  const orig = Math.random;
  try { Math.random = seeded(7); const race = makeRace(K, tid, (C2, tt) => SETUPS.crash.opts(C2, tt, 'cs')); let s = '';
    const m = Math.round(secs / DT); for (let k = 1; k <= m; k++) { stepRace(K, race, k, SETUPS.crash.drive); if (k % 600 === 0) s += raceState(race); }
    return { s, dmg: Math.max(...race.cars.map(c => c.dmg || 0)), panes: race.cars.reduce((t, c) => t + (c.pane ? out(c) : 0), 0) };
  } finally { Math.random = orig; }
}
{
  const OFF = loadCore(); OFF.PANE.big = Infinity; OFF.PANE.d0 = 8; OFF.PANE.d1 = 9; OFF.PANE.from = 8; OFF.PANE.end = 99; OFF.PANE.v = Infinity;   // (the panes switched off: no knock is big, the damage never reaches them)
  const BASE = process.env.SIPE_BASE ? loadCore(process.env.SIPE_BASE) : null;
  const o = car(OFF, OFF.MODELS[0]); for (let k = 0; k < 6; k++) knock(OFF, o, 6, 1, 0);
  check('switched off, the panes follow the old groups alone', o.pane.out.every((v, i) => !!v === !!o.winOut[OFF.panesOf(o.m)[i].g]));
  for (const [name, K] of [['the panes off', OFF]].concat(BASE ? [['the copy before (SIPE_BASE)', BASE]] : [])) {
    const diff = [], hits = []; let tot = 0;
    const L = K === OFF ? ALL : ALL.filter(M => (K.MODELS.concat(K.PROMET || [])).some(m => m.id === M.id));
    for (const M of L) for (const seed of [3, 17]) {
      const M2 = K.MODELS.concat(K.PROMET || []).find(m => m.id === M.id), a = row(C, M, seed), b = row(K, M2, seed);
      tot += a.k; if (a.s !== b.s) diff.push(M.id); if (a.k !== b.k) hits.push(`${M.id} ${a.k}/${b.k}`);
    }
    check(`${name}: ${L.length} vehicles, two rows of knocks to the wreck each (${tot} knocks): the damage, the zones, the corners, the parts and the old windows the same to the last bit`, !diff.length, few(diff));
    check(`${name}: the same count of knocks to the wreck`, !hits.length, few(hits));
    const tid = ['jezero', 'toskana'].find(id => C.TRACKS.some(d => d.id === id) && K.TRACKS.some(d => d.id === id)) || C.TRACKS.find(d => !d.test).id;
    const a = drive(C, tid, 40), b = drive(K, tid, 40);
    check(`${name}: 40 s of a race with a crash on ${tid} (stepCS, the grip, the damage, every plain field of every car): the same to the last bit`, a.s === b.s && a.s.length > 1000, `damage up to ${(a.dmg * 100).toFixed(0)} %, ${a.panes} panes out`);
    if (K === OFF) check('that race did damage (the comparison is not empty)', a.dmg > 0.01, `${(a.dmg * 100).toFixed(1)} %`);
  }
  if (!BASE) console.log('     (SIPE_BASE not set: the copy from before the panes is not compared here)');
}

// 4. K137: the trucks, the tankers, the open racer, the kart, and the traffic's bus and trucks (PM.GEN: no models of their own, Traffic._dent's Cars)
{
  const ids = (id) => { const M = C.MODELS.find(m => m.id === id); return M && M.panes ? M.panes.map(q => q.id + q.g).join(' ') : 'no list'; };
  check('TITAN and TITAN CISTERNA: the cab\'s four panes (windscreen, the cab\'s rear window, the two door windows), none on the box or the tank',
    ids('titan') === 'W0 R1 DL2 DR3' && ids('cisterna') === 'W0 R1 DL2 DR3', ids('titan') + ' | ' + ids('cisterna'));
  check('BIZON 70: its wrap-around screen in three (the middle, the two side ends), no rear glass', ids('bizon') === 'W0 QL2 QR3', ids('bizon'));
  const G = (C.PM && C.PM.GEN) || {}, gen = [2, 5, 6].map(p => G[p]).filter(Boolean), cnt = gen.map(M => (M.panes || []).length).join(' ');
  check('the traffic\'s bus 16 panes (windscreen, rear, six a side, the driver\'s window, the door), a semi\'s tractor and a box truck 3 each', cnt === '16 3 3', cnt);
  const badL = gen.filter(M => { const L = M.panes || [], S = new Set(L.map(q => q.id)); return !L.length || L.length > 24 || S.size !== L.length ||
    L.some(q => !/^[A-Za-z0-9]{1,8}$/.test(q.id) || ![0, 1, 2, 3].includes(q.g) || !(Math.abs(q.lx) <= 1) || !(Math.abs(q.lz) <= 1.2) || (q.g === 2 && q.lz >= 0) || (q.g === 3 && q.lz <= 0)); }).map(M => M.id);
  check('their lists are valid (ids, groups, places; a left pane on the left)', gen.length === 3 && !badL.length, few(badL));
  const BIG = C.PANE.big + 0.2, grp = ['titan', 'cisterna', 'bizon'].map(id => C.MODELS.find(m => m.id === id)).filter(Boolean).concat(gen);
  const first = [], more = [], late = [], dir = [];
  for (const M of grp) {
    const PL = C.panesOf(M), N = PL.length, S = spots(11, 400), c = car(C, M); let k = 0;
    while (out(c) < N && k < 400) { const o0 = out(c); knock(C, c, BIG, S[k][0], S[k][1]); k++; if (k === 1 && out(c) < 1) first.push(M.id); if (out(c) <= o0) more.push(M.id); }
    if (out(c) < N || c.dmg >= PM_WRECK || wheelOff(c) && k < N) late.push(`${M.id} ${out(c)}/${N} at ${(c.dmg * 100).toFixed(0)} %`);
    // by the blow's direction: the nearest pane first, then the next nearest of those still whole (three blows at one place)
    for (const [u, w] of [[1, 0], [-1, 0], [0, -1], [0, 1], [0.7, -0.7], [0.7, 0.7]]) {
      const d = car(C, M), e = (q) => Math.hypot(q.lx - u, q.lz - w) + endOwn(q, u, w), ord = PL.map((q, i) => i).sort((a, b) => e(PL[a]) - e(PL[b]) || a - b);
      for (let j = 0; j < Math.min(3, N); j++) { knock(C, d, BIG, u, w); if (wheelOff(d) || d.winOut.some(v => v)) break;
        if (e(PL[d.pane.out.map((v, i) => v ? i : -1).filter(i => i >= 0).sort((a, b) => e(PL[b]) - e(PL[a]))[0]]) > e(PL[ord[j]]) + 1e-9) { dir.push(`${M.id} ${u}/${w} #${j + 1}`); break; } }
    }
  }
  check(`K137, ${grp.length} vehicles: the first big knock breaks a pane`, grp.length === 6 && !first.length, few(first));
  check('K137: every next big knock breaks one pane more (or more, by the damage)', !more.length, few(more));
  check('K137: every pane is out before the vehicle is a wreck (below 75 %)', !late.length, few(late));
  check('K137: the panes go in the order of their distance from the blow, an end\'s own glass first (nose, tail, both sides, both front corners)', !dir.length, few(dir));
  const nose = (M, u, w) => { const c = car(C, M); knock(C, c, BIG, u, w); return C.panesOf(M)[c.pane.out.indexOf(1)].id; };
  const T = C.MODELS.find(m => m.id === 'titan'), B = G[2];
  check('TITAN: a blow at the nose the windscreen, at the tail the cab\'s rear window, at a side that door\'s window', !!T && [nose(T, 1, 0), nose(T, -1, 0), nose(T, 0, -1), nose(T, 0, 1)].join(' ') === 'W R DL DR');
  check('the bus: at the nose the windscreen, at the tail the rear window, at the left side\'s middle a window there, at the right front the door',
    !!B && [nose(B, 1, 0), nose(B, -1, 0), nose(B, 0, -1), nose(B, 0.8, 1)].join(' ') === 'W R L4 VD', B ? [nose(B, 1, 0), nose(B, -1, 0), nose(B, 0, -1), nose(B, 0.8, 1)].join(' ') : '');
  // small knocks alone and a wheel off, the traffic's three (the cars of the group go with every model above)
  const sm = gen.filter(M => { const c = car(C, M), S = spots(9, 3000); let k = 0; while (c.dmg < PM_WRECK - 0.02 && k < 3000 && !wheelOff(c)) { knock(C, c, 0.5, S[k][0], S[k][1]); k++; } return out(c) < M.panes.length; }).map(M => M.id);
  check('the traffic\'s bus and trucks, small knocks alone: every pane out before the wreck', !sm.length, few(sm));
}

// 5. K132 (#2098): the sports group, each vehicle's panes as its body has them (the renderer's glass, counted in the game: the windscreen,
// the rear glass, a side's door window and the one behind it; the GAD a roadster with its windscreen alone, the BLISK's and the
// STRELICA's aero screens in three pieces; the SRŠEN and the HUDOURNIK have no glass and no list), and the order they go in by the blow's side
{
  const K132 = { kolibri: 'W R DL DR QL QR', gad: 'W', jastreb: 'W R DL DR QL QR', kondor: 'W R DL DR QL QR', orel: 'W R DL DR QL QR', sokol: 'W R DL DR QL QR', skobec: 'W R DL DR D2L D2R',
    raketa: 'W R DL DR QL QR', tornado: 'W R DL DR QL QR', osa: 'W R DL DR QL QR', blisk: 'W SL SR', strelica: 'W SL SR' }, BARE = ['srsen', 'hudournik'];
  const BIG = C.PANE.big + 0.2, byId = (id) => C.MODELS.find(M => M.id === id), ids = Object.keys(K132);
  // a row of big knocks at one place: the panes in the order they break (one a knock), the damage after the last
  const order = (M, u, w) => { const c = car(C, M), PL = C.panesOf(M), L = []; let one = true;
    while (out(c) < PL.length && L.length < 30) { const b = c.pane.out.slice(); knock(C, c, BIG, u, w); const now = PL.filter((q, i) => c.pane.out[i] && !b[i]).map(q => q.id); if (now.length !== 1) one = false; L.push(...now); if (!now.length) break; }
    return { L, one, dmg: c.dmg, wheel: wheelOff(c), n: c.pane.n }; };
  const miss = ids.concat(BARE).filter(id => !byId(id));
  check(`K132: the group's ${ids.length + BARE.length} vehicles are in the game`, !miss.length, few(miss));
  const lists = ids.filter(id => byId(id) && (byId(id).panes || []).map(q => q.id).join(' ') !== K132[id]);
  check('K132: each names its panes as its body has them (six of a closed car, the roadster\'s windscreen, an aero screen\'s three pieces)', !lists.length, few(lists));
  check('K132: the two cars without glass have an empty list (K219, part 8)', BARE.every(id => byId(id) && byId(id).panes && !byId(id).panes.length), few(BARE.filter(id => byId(id) && !(byId(id).panes && !byId(id).panes.length))));
  const skew = ids.filter(id => { const PL = (byId(id) || {}).panes || []; return PL.some(q => q.g === 2 && !PL.some(o => o.g === 3 && o.lx === q.lx && o.lz === -q.lz && o.id === q.id.replace(/L$/, 'R'))) || PL.some(q => q.g < 2 && q.lz !== 0)
    || PL.filter(q => q.g === 2).length !== PL.filter(q => q.g === 3).length || PL.filter(q => q.g === 0).length !== 1; }).map(String);
  check('K132: one windscreen on the middle line, a side\'s panes mirrored on the other', !skew.length, few(skew));
  const front = [], rear = [], side = [], all = [], rows = [];
  for (const id of ids) { const M = byId(id); if (!M || !M.panes) continue; const PL = M.panes, N = PL.length, g = (pid) => PL.find(q => q.id === pid).g;
    const F = order(M, 1, 0), B = order(M, -1, 0), Lf = order(M, 0, -1), Rt = order(M, 0, 1);
    if (F.L[0] !== 'W') front.push(id + ' ' + F.L[0]);
    if (PL.some(q => q.g === 1) ? B.L[0] !== 'R' : false) rear.push(id + ' ' + B.L[0]);
    const nS = PL.filter(q => q.g === 2).length;   // (a blow at a side: that side's panes first, the far side's last)
    if (Lf.L.slice(0, nS).some(p => g(p) !== 2) || Rt.L.slice(0, nS).some(p => g(p) !== 3) || (nS && (Lf.L.slice(-nS).some(p => g(p) !== 3) || Rt.L.slice(-nS).some(p => g(p) !== 2)))
      || Lf.L.map(p => g(p) < 2 ? p : g(p) === 2 ? p.replace(/L$/, 'R') : p.replace(/R$/, 'L')).join(' ') !== Rt.L.join(' ')) side.push(`${id} ${Lf.L.join('>')} / ${Rt.L.join('>')}`);
    for (const [nm, Q] of [['front', F], ['rear', B], ['left', Lf], ['right', Rt]]) if (!Q.one || Q.L.length !== N || Q.n !== N || Q.wheel || Q.dmg >= PM_WRECK) all.push(`${id} ${nm}: ${Q.L.length}/${N} after ${Q.n} knocks at ${(Q.dmg * 100).toFixed(0)} %`);
    rows.push(`${id} ${N}: ${F.L.join('>')} (${(F.dmg * 100).toFixed(0)} %)`);
  }
  check('K132: a blow at the nose breaks the windscreen first', !front.length, few(front));
  check('K132: a blow at the tail breaks the rear glass first (where the car has one)', !rear.length, few(rear));
  check('K132: a blow at a side breaks that side\'s panes first and the far side\'s last, the two sides alike', !side.length, few(side));
  check('K132: as many big knocks as the car has panes, from any side: one pane a knock, all of them out, no wheel off, the car far from a wreck', !all.length, few(all));
  console.log('     (from the nose: ' + rows.join('; ') + ')');
}

// 5b. K211 (#2098): the SRŠEN 3 and the HUDOURNIK 26, the two Formula cars. Neither has glass in truth (an open cockpit under a halo, no
// windscreen, no aero screen, no side or rear window), so neither gets a pane added: an empty list (K219, part 8), and their bodies as the
// game builds them (the outer shell and the inner block, Normalni and Visoki) have not one triangle in a glass colour. (K232: from
// sipe/srsen-hudournik-2412, where these cars had no list and the core's four old groups; its two checks of that are the empty list's here)
{
  const BARE = ['srsen', 'hudournik'], BIG = C.PANE.big + 0.2, byId = (id) => C.MODELS.find(M => M.id === id);
  check('K211: the two Formula cars have no glass, so an empty list and no pane', BARE.every(id => byId(id) && Array.isArray(byId(id).panes) && !byId(id).panes.length && !C.panesOf(byId(id)).length), few(BARE.filter(id => !byId(id) || C.panesOf(byId(id)).length)));
  const noGlassParts = BARE.filter(id => { const M = byId(id), m = (M && M.def && M.def.mounts) || null; return !m || !m.barva || !!m.zatemnitev; });
  check('K211: no place for the garage\'s glass on them (the mounts name no window tint, zatemnitev)', !noGlassParts.length, few(noGlassParts));
  let R = null; try { R = require('./lib/deli-geo.js').loadRender(C).Render; } catch (e) { R = null; }
  const glassOf = (id, hi) => { const T = R.kitTry(id, null, {}, hi); if (!T || T.status !== 'ok') return -1; const c = T.geo.attributes.color.array; let g = 0;
    const is = (o) => (Math.abs(c[o] - 0.1) < 0.02 && Math.abs(c[o + 1] - 0.13) < 0.02 && Math.abs(c[o + 2] - 0.19) < 0.02) || (Math.abs(c[o] - 0.04) < 0.02 && Math.abs(c[o + 1] - 0.05) < 0.02 && Math.abs(c[o + 2] - 0.08) < 0.02);   // (the renderer's glass colours, findGlass)
    for (let o = 0; o < c.length; o += 9) if (is(o) && is(o + 3) && is(o + 6)) g++; return g; };
  const cnt = R ? BARE.map(id => [id, glassOf(id, 0), glassOf(id, 1)]) : [];
  check('K211: their bodies as built have no glass triangle (the renderer\'s glass colours; Normalni and Visoki)', !!R && cnt.every(q => q[1] === 0 && q[2] === 0), cnt.map(q => q.join(' ')).join('; '));
  const ctl = R ? glassOf('kolibri', 0) : 0;
  check('K211: the same count finds the Kolibri\'s glass (the check sees glass where there is some)', ctl > 0, ctl + ' triangles');
  const rule = [];
  for (const id of BARE) { const M = byId(id); if (!M) continue;
    for (const [nm, u, w] of [['nose', 1, 0], ['tail', -1, 0], ['left', 0, -1], ['right', 0, 1]]) { const c = car(C, M); let p = 0;
      for (let k = 0; k < 4; k++) { knock(C, c, BIG, u, w); if (c.pane.out.length || c.pane.n || C.paneG(c).some(v => v)) p++; }
      if (p || !(c.dmg > 0) || c.dmg >= C.PANE.end || wheelOff(c) || (c.wreck && c.wreck.out)) rule.push(`${id} ${nm}: ${p} with a pane, at ${(c.dmg * 100).toFixed(0)} %`); } }
  check('K211: four big knocks from each side: no pane and none counted, the damage below 70 %, no wheel off, the car driving', !rule.length, few(rule));
}

// 6. the vehicles one by one (#2098 K135: the panes each of them really has, counted on its body; the order by where the blow lands)
{
  // id: its panes in the order of its list; then the first pane out for a blow on the nose, the tail, the left, the right
  const K135 = { levk: ['W', 'W W W W'], levs: ['W R DL DR QL QR', 'W R DL DR'], kamen: ['W DL DR', 'W W DL DR'], zrcalni: ['W DL DR', 'W W DL DR'],
    superkombi: ['W R DL DR QL QR', 'W R DL DR'], pescenjak: ['W', 'W W W W'], mrozdirka: ['W R DL DR QL QR', 'W R QL QR'], sovadirka: ['W QL QR', 'W W QL QR'],
    nosorogmt: ['W RL RR DL DR', 'W RL DL DR'], slonmt: ['W R DL DR', 'W R DL DR'], goljat: ['W R', 'W R R R'] };
  const BIG = C.PANE.big + 0.2, list = [], ord = [], all = [], side = [];
  for (const id in K135) {
    const M = C.MODELS.find(m => m.id === id), ids = K135[id][0].split(' '), want = K135[id][1].split(' ');
    if (!M || !M.panes || M.panes.map(q => q.id).join(' ') !== ids.join(' ') || M.panes.some(q => q.k !== q.id)) { list.push(id); continue; }
    [[1, 0], [-1, 0], [0, -1], [0, 1]].forEach(([u, w], j) => { const c = car(C, M); knock(C, c, BIG, u, w); const got = M.panes.filter((q, i) => c.pane.out[i]).map(q => q.id).join(' '); if (got !== want[j]) ord.push(`${id} ${'nose tail left right'.split(' ')[j]}: ${got}`); });
    // a row of blows on the left: its left panes before any on the right; then round the body till all are out, the vehicle still driving
    { const sd = (q) => q.g >= 2 && q.lz !== 0, c = car(C, M), nl = M.panes.filter(q => sd(q) && q.lz < 0).length; for (let k = 0; k < nl; k++) knock(C, c, BIG, 0.1, -1); if (M.panes.some((q, i) => sd(q) && (q.lz < 0) !== !!c.pane.out[i] && (q.lz < 0 || c.pane.out[i]))) side.push(id); }   // (the side windows: the twin rear doors' two are the tail's, left and right of its middle)
    { const c = car(C, M), S = spots(21, 40); let k = 0; while (out(c) < ids.length && k < 40) { knock(C, c, BIG, S[k][0], S[k][1]); k++; }
      if (k !== ids.length || c.dmg >= PM_WRECK || wheelOff(c) || (c.wreck && c.wreck.out)) all.push(`${id}: ${out(c)}/${ids.length} after ${k}, ${(c.dmg * 100).toFixed(0)} %`); }
  }
  check(`K135, ${Object.keys(K135).length} vehicles: each names the panes its body has, each its own picture`, !list.length, few(list));
  check('K135: a blow on the nose, the tail, the left, the right breaks the pane it should', !ord.length, few(ord));
  check('K135: blows on the left break the left panes before any on the right', !side.length, few(side));
  check('K135: as many big knocks as panes and all are out, the vehicle not a wreck yet', !all.length, few(all));
  // the NOSOROG MT's twin rear doors (#2098 K227): a window each, RL and RR (one pane R before); a blow at the tail breaks the one on its
  // side alone, the next one there the other, the windscreen and the door windows whole; no other vehicle names such a pair
  { const M = C.MODELS.find(m => m.id === 'nosorogmt'), seq = (w) => { const c = car(C, M), o = []; for (let k = 0; k < 2; k++) { knock(C, c, BIG, -1, w); o.push(M.panes.filter((q, i) => c.pane.out[i]).map(q => q.id).join('+')); } return o.join(' '); };
    const got = M ? [seq(-0.25), seq(0.25), seq(-1), seq(1)].join(' | ') : 'no model';
    check('the NOSOROG MT: a blow at the tail breaks the rear door window of its side alone, the next one the other', got === 'RL RL+RR | RR RL+RR | RL RL+RR | RR RL+RR', got);
    const pair = C.MODELS.concat(C.PROMET || []).filter(m => m.id !== 'nosorogmt' && C.panesOf(m).some(q => q.k === 'RL' || q.k === 'RR')).map(m => m.id);
    check('no other vehicle names twin rear windows', !pair.length, few(pair)); }
}

// 7. K209 (#2098): the FORMULA ORKAN. An open cockpit under a halo: no windscreen, no window; its only glass the two mirrors', each a
// pane of its own where its mirror is (ML on the left, MR on the right; the renderer's fMirGlass, a piece of glass on each mirror)
{
  const M = C.MODELS.find(m => m.id === 'formula'), PL = (M && M.panes) || [], BIG = C.PANE.big + 0.2;
  check('K209: the ORKAN names its two panes, the mirrors\' glass: ML on the left, MR on the right, mirrored', PL.map(q => q.id).join(' ') === 'ML MR' && PL[0].g === 2 && PL[1].g === 3 && PL[0].lz < 0 && PL[0].lz === -PL[1].lz && PL[0].lx === PL[1].lx && PL.every(q => q.k == null), JSON.stringify(PL));
  if (PL.length === 2) {
    const row = (u, w) => { const c = car(C, M), L = []; for (let k = 0; k < 2; k++) { const b = c.pane.out.slice(); knock(C, c, BIG, u, w); L.push(PL.filter((q, i) => c.pane.out[i] && !b[i]).map(q => q.id).join('+')); } return { L: L.join(' '), dmg: c.dmg, wheel: wheelOff(c), out: !!(c.wreck && c.wreck.out) }; };
    const Lf = row(0.1, -1), Rt = row(0.1, 1), F = row(1, 0), B = row(-1, 0), FL = row(1, -0.6), BR = row(-1, 0.6), all = [Lf, Rt, F, B, FL, BR];
    check('K209: a blow on the left breaks the left mirror\'s glass first, on the right the right one\'s; the next big knock the other', Lf.L === 'ML MR' && Rt.L === 'MR ML' && FL.L === 'ML MR' && BR.L === 'MR ML', [Lf, Rt, FL, BR].map(q => q.L).join(' / '));
    check('K209: from the nose or the tail too: one pane a big knock, both out after two, no wheel off, the car far from a wreck', all.every(q => q.L.split(' ').length === 2 && q.L.indexOf('+') < 0 && !q.L.split(' ').some(p => !p) && !q.wheel && !q.out && q.dmg < PM_WRECK), all.map(q => `${q.L} ${(q.dmg * 100).toFixed(0)} %`).join(' / '));
    const c = car(C, M), S = spots(9, 3000); let k = 0, first = -1; while (c.dmg < C.PANE.end - 0.02 && k < 3000 && !wheelOff(c)) { knock(C, c, 0.5, S[k][0], S[k][1]); k++; if (first < 0 && out(c)) first = c.dmg; }
    check('K209: small knocks alone: the first pane not before 30 % of the damage (PANE.from), both out before the car can lose a wheel (PANE.end)', out(c) === 2 && first >= C.PANE.from && !wheelOff(c), `${out(c)}/2 at ${(c.dmg * 100).toFixed(0)} %, the first at ${(first * 100).toFixed(0)} %`);
  }
}

// 8. K219 (#2098): the vehicles with no glass at all (the kart MRAVLJA, the open single-seaters SRŠEN 3 and HUDOURNIK 26: no
// glass triangle on their bodies) have an empty list: no pane, none counted, no group out for the garage's list of the damage (paneG;
// js/game.js skodaOf: tests/browser/garaza-detajl.test.mjs) whatever the old groups (c.winOut) say; they are wrecked by the same knocks as
// before. Every other vehicle: the same to the last bit, the panes too, as the copy this change started from, compared only with SIPE_BASE
// set (K232: no commit written here, else the test fails on every merge with a branch that changes another vehicle's panes on purpose).
// The base must be the tree without this change alone: for this branch 193896888; after a merge the same merge without this branch:
//   git worktree add /tmp/prej 193896888 && SIPE_BASE=/tmp/prej node tests/sipe-vsa-vozila.test.js
{
  const byId = (K, id) => K.MODELS.concat(K.PROMET || []).find(M => M.id === id), B4 = BREZ.map(id => byId(C, id)).filter(Boolean), BIG = C.PANE.big + 0.2;
  check(`K219: the ${BREZ.length} vehicles with no glass are in the game, each with an empty list`, B4.length === BREZ.length && B4.every(M => Array.isArray(M.panes) && !M.panes.length && !C.panesOf(M).length), BREZ.filter(id => !byId(C, id) || C.panesOf(byId(C, id)).length).join(' '));
  const cnt = [], grp = [], kept = [], end = [];
  for (const M of B4) {
    const c = car(C, M), S = spots(5, 400); let k = 0, wo = 0;
    if (c.pane.out.length || c.pane.n) cnt.push(M.id + ' new');
    while (c.dmg < WRECK && k < 400) { knock(C, c, BIG, S[k][0], S[k][1]); k++; if (c.winOut.some(v => v)) wo = 1;
      if (c.pane.out.length || c.pane.n) cnt.push(`${M.id} knock ${k}`); if (C.paneG(c).some(v => v)) grp.push(`${M.id} knock ${k}`); const w = C.wreckOf(c); if (w && w.po !== undefined) kept.push(`${M.id} knock ${k}`); }
    if (!(c.dmg >= WRECK) || !wo) end.push(`${M.id}: ${(c.dmg * 100).toFixed(0)} % after ${k}, old groups ${c.winOut.join('')}`);
    const P = C.partsOf(M), d = car(C, M); if (P && P.wheelFL) { C.detachPart(d, 'wheelFL', P.wheelFL); if (d.pane.out.length || C.paneG(d).some(v => v)) cnt.push(M.id + ' wheel'); }
    const e = car(C, M); C.applyDamage(e, 1 / (M.dmgK || 1), M.len / 2, 0); C.applyDamage(e, 0.5 / (M.dmgK || 1)); if (e.pane.out.length || e.pane.n || C.paneG(e).some(v => v)) cnt.push(M.id + ' one blow');
  }
  check('K219: big knocks to the wreck, a wheel torn off, one huge blow, the spread wear: no pane, no big knock counted', !cnt.length, few(cnt));
  check('K219: no group of glass for the garage\'s list (paneG), the old groups (winOut) broken or not', !grp.length, few(grp));
  check('K219: the kept wear names no pane', !kept.length, few(kept));
  check('K219: those knocks did wreck each of them and did break the old groups (the checks above are not empty)', !end.length, few(end));
  check('K219: a car object with its old groups alone (the garage\'s): no glass on a vehicle without any, the groups as they are on one with glass', C.paneG({ m: byId(C, 'mravlja'), winOut: [1, 1, 1, 1] }).join('') === '0000' && C.paneG({ m: byId(C, 'kolibri'), winOut: [1, 0, 0, 1] }).join('') === '1001');

  // the copy before
  const dir = process.env.SIPE_BASE || '', B = dir ? loadCore(dir) : null;
  if (!B) console.log('     (SIPE_BASE not set: K219, the copy before is not compared here)');
  else if (!B.panesOf) console.log('     (SIPE_BASE is a copy from before the panes: K219 is not compared with it, only part 3)');
  else {
    const BALL = B.MODELS.concat(B.PROMET || []);
    // everything of section 3's state and the panes: each pane, the big knocks counted, the garage's groups, the kept wear
    const full = (K, c) => state(c) + JSON.stringify([c.pane.out, c.pane.n, K.paneG(c), K.wreckOf(c)]);
    const rowF = (K, M, seed, withPanes) => { const c = car(K, M), r = seeded(seed), L = []; let k = 0;
      while (c.dmg < WRECK && k < 3000) { const a = r() * Math.PI * 2, f = 0.2 + r() * r() * 6; knock(K, c, f, Math.cos(a) * 0.95, Math.sin(a) * 0.95); k++; if (k % 5 === 0) L.push(withPanes ? full(K, c) : state(c)); }
      L.push(withPanes ? full(K, c) : state(c)); return { k, s: L.join('\n') }; };
    const OWN = ['nosorogmt', 'pelektricni'];   // (their lists of panes changed for themselves (B781): the driving and the damage as before, their panes in their own checks)
    const ids = (K) => K.MODELS.concat(K.PROMET || []).map(M => M.id).join(' ');
    check(`K219, the copy before: the same ${ALL.length} vehicles in the same order`, ids(C) === ids(B) && ALL.length === BALL.length);
    const defs = ALL.filter(M => BREZ.indexOf(M.id) < 0 && OWN.indexOf(M.id) < 0).filter(M => { const M2 = byId(B, M.id); return !M2 || JSON.stringify(M) !== JSON.stringify(M2) || JSON.stringify(C.panesOf(M)) !== JSON.stringify(B.panesOf(M2)) || JSON.stringify(C.partsOf(M)) !== JSON.stringify(B.partsOf(M2)); }).map(M => M.id);
    check(`K219: the other ${ALL.length - BREZ.length - OWN.length} vehicles: the model (every field), its panes and its parts the same as before`, !defs.length, few(defs));
    const defs4 = B4.filter(M => { const M2 = byId(B, M.id), a = Object.assign({}, M), b = Object.assign({}, M2); delete a.panes; delete b.panes; if (a.def) { a.def = Object.assign({}, a.def); delete a.def.sipe; } return JSON.stringify(a) !== JSON.stringify(b) || M2.panes !== undefined; }).map(M => M.id);
    check('K219: the three without glass: the model the same as before but for the empty list (before: no list, the four old groups)', !defs4.length, few(defs4));
    const diff = [], hits = [], diff4 = [], hits4 = [], was = []; let tot = 0, tot4 = 0;
    for (const M of ALL) for (const seed of [3, 17, 29]) {
      const M2 = byId(B, M.id); if (!M2) { diff.push(M.id); break; } const bare = BREZ.indexOf(M.id) >= 0, own = OWN.indexOf(M.id) >= 0, a = rowF(C, M, seed, !bare && !own), b = rowF(B, M2, seed, !bare && !own);
      if (bare) { tot4 += a.k; if (a.s !== b.s) diff4.push(M.id); if (a.k !== b.k) hits4.push(`${M.id} ${a.k}/${b.k}`); }
      else { tot += a.k; if (a.s !== b.s) diff.push(M.id); if (a.k !== b.k) hits.push(`${M.id} ${a.k}/${b.k}`); }
    }
    check(`K219: the other ${ALL.length - BREZ.length} vehicles, three rows of knocks to the wreck each (${tot} knocks): the damage, the zones, the parts, each pane, the big knocks counted, the garage's groups and the kept wear (${OWN.join(', ')}: without the panes) the same as before to the last bit`, !diff.length, few(diff));
    check('K219: the others: the same count of knocks to the wreck', !hits.length, few(hits));
    check(`K219: the three without glass (${tot4} knocks): the damage, the zones, the corners, the parts and the old groups the same as before to the last bit`, !diff4.length, few(diff4));
    check('K219: the three without glass: wrecked by the same count of knocks as before', !hits4.length && tot4 > 0, few(hits4));
    // before, the garage's groups of these three did show glass (what this change takes away)
    for (const M of B4) { const c = car(B, byId(B, M.id)); for (let k = 0; k < 12; k++) knock(B, c, BIG, 1, 0); if (B.paneG(c).some(v => v)) was.push(M.id); }
    check('K219: before, the garage\'s groups of the three did name glass (the fault this change removes)', was.length === B4.length, few(was));
    const tid = ['jezero', 'toskana'].find(id => C.TRACKS.some(d => d.id === id) && B.TRACKS.some(d => d.id === id));
    for (const set of ['crash', 'formula']) { if (!tid || !SETUPS[set]) continue;
      const run = (K) => { const orig = Math.random; try { Math.random = seeded(7); const race = makeRace(K, tid, (C2, tt) => SETUPS[set].opts(C2, tt, 'cs')); let s = ''; const m = Math.round(40 / DT);
        for (let k = 1; k <= m; k++) { stepRace(K, race, k, SETUPS[set].drive); if (k % 600 === 0) s += raceState(race); } return { s, dmg: Math.max(...race.cars.map(c => c.dmg || 0)), who: race.player.m.id }; } finally { Math.random = orig; } };
      const a = run(C), b = run(B);
      check(`K219: 40 s of a race with a crash on ${tid} (${set}, the player's ${a.who}): the driving and the damage the same as before to the last bit`, a.s === b.s && a.s.length > 1000 && a.dmg > 0.01, `damage up to ${(a.dmg * 100).toFixed(0)} %`);
    }
  }
}

// 9. K225b (#2098): the traffic's bus, semi and box truck on the road, by Traffic._dent as the game's own touches call it: v.pn, the panes out
// that the renderer opens on their shells (tests/browser/promet.test.mjs)
{
  const TR = ['caracoles', 'cusco', 'rastro', 'riohondo'].find(id => C.TRACKS.some(d => d.id === id)), was = Math.random, first = [], more = [], late = [], lose = [], full = [], whole = [], list = [], seen = [];
  Math.random = seeded(3);
  const r = new C.Race(new C.Track(C.TRACKS.find(d => d.id === TR)), { numAI: 1, playerGrid: 2, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2, traffic: true }), tf = r.tf; r.start();
  const box = tf.veh.filter(o => o.p === 2 && !o.pm)[1]; if (box && !tf.veh.some(o => o.p === 6)) { const B = C.PM.GEN[6]; Object.assign(box, { p: 6, len: B.len, wid: B.wid, mass: B.mass }); }   // (a rare one, 4 % of the traffic: none on this road, a bus made one)
  const cnt = (v) => { let k = 0; for (let m = v.pn ? v.pn[0] : 0; m; m >>= 1) k += m & 1; return k; };
  for (const p of [2, 5, 6]) for (const real of [0, 1]) {
    const M = C.PM.GEN[p], v = tf.veh.find(o => o.p === p && !o.pm) || (p === 6 && box), N = M.panes.length, tag = `${M.id}${real ? ' Realistična' : ''}`; if (!v) { list.push(tag); continue; }
    let u = 0; while (C.PM.amt(u, M.mass, 12500) < (C.PANE.big + 0.2) / C.hitsOf(M)) u += 0.05;   // (the closing speed of a knock just big enough, from a heavy vehicle)
    const at = (a, b) => { const lx = a * v.len / 2, lz = b * v.wid / 2, c = Math.cos(v.h), s = Math.sin(v.h); tf._dent(v, u, v.x + lx * c - lz * s, v.z + lx * s + lz * c, 12500); };
    C.setTest(real ? { cv: 6 } : null);
    for (const q of tf.pmCars.slice()) tf._whole(q); tf._whole(v);
    const S = spots(5, 60); let k = 0;
    while (cnt(v) < N && k < 60) { const o = cnt(v); at(S[k][0], S[k][1]); k++; if (k === 1 && cnt(v) < 1) first.push(tag); if (cnt(v) <= o) more.push(`${tag} #${k}`);
      if (k === 2) { const m = v.pn[0]; tf.pmCars.splice(tf.pmCars.indexOf(v), 1); v.car = null; at(S[k][0], S[k][1]); k++; if ((v.pn[0] & m) !== m || cnt(v) < Math.min(N, 3) || !v.car) lose.push(tag); } }
    if (cnt(v) < N || v.wreck || v.dmg >= C.PANE.end) late.push(`${tag} ${cnt(v)}/${N} at ${(v.dmg * 100).toFixed(0)} %`); seen.push(`${tag} ${N} after ${k}, ${(v.dmg * 100).toFixed(0)} %`);
    tf._whole(v); if (cnt(v) || v.pn[1]) whole.push(tag);
    const keep = tf.pmCars, cl = tf.cl; tf.cl = [r.player]; tf.pmCars = Array.from({ length: C.PM.FULL }, () => ({ x: r.player.x, z: r.player.z, car: {} })); at(1, 0); const a = cnt(v), hadCar = !!v.car; at(1, 0); if (hadCar || a < 1 || cnt(v) <= a) full.push(`${tag} ${a} ${cnt(v)}`); tf.cl = cl; tf.pmCars = keep.filter(o => o !== v); tf._whole(v);
  }
  // (the same by _dent: big knocks while a pane is whole, then a very hard one, a quarter of the vehicle: no wreck; the van, tf1, too)
  C.setTest(null); const hardEnd = [], gone = [];
  for (const p of [1, 2, 5, 6]) {
    const M = C.PM.GEN[p], v = tf.veh.find(o => o.p === p && !o.pm) || (p === 6 && box) || Object.assign(box, { p, len: M.len, wid: M.wid, mass: M.mass }), N = C.panesOf(M).length, spd = (a) => { let u = 0; while (C.PM.amt(u, M.mass, 12500) < a) u += 0.05; return u; };
    const at = (u) => { const lx = v.len / 2, c = Math.cos(v.h), s = Math.sin(v.h); tf._dent(v, u, v.x + lx * c, v.z + lx * s, 12500); }, big = spd((C.PANE.big + 0.2) / C.hitsOf(M)), hard = spd(25 / C.hitsOf(M)) - 0.05, left = () => N - (v.car ? out(v.car) : 0);
    let m = 0; for (const q of tf.pmCars.slice()) tf._whole(q); tf._whole(v); while (left() && m < 60) { at(big); m++; } if (left()) gone.push(M.id);
    tf._whole(v); for (let i = 0; i < m - 1; i++) at(big); const o = left(); at(hard); if (!o || v.wreck || v.dmg >= C.PANE.end) hardEnd.push(`${M.id} ${N - o}/${N}, then ${(v.dmg * 100).toFixed(0)} %`); tf._whole(v);
  }
  check('the van, the bus and the trucks on the road (_dent): while a pane is whole, one very hard blow does not end them', !hardEnd.length && !gone.length, few(hardEnd.concat(gone)));
  C.setTest(null); Math.random = was;
  check('K225b: a bus, a semi and a box truck are on the road', !list.length, few(list));
  check('K225b: the first big knock breaks a pane', !first.length, few(first));
  check('K225b: every next one breaks one more', !more.length, few(more));
  check('K225b: all of them out before the vehicle is a wreck (below 70 %)', !late.length, few(late) || seen.join('; '));
  check('K225b: its Car lost to another vehicle: the panes stay out, the next knock breaks a whole one', !lose.length, few(lose));
  check('K225b: no free Car: the panes break all the same', !full.length, few(full));
  check('K225b: back on the road whole: every pane back', !whole.length, few(whole));
}

// 10. K1594 (#2406): every real touch breaks a pane, on the side struck (Core.paneHit); into the back of another: its rear window and the striker's
// windscreen at the first touch; a rub (closing under PANE.v) none; one crash one pane. By the game's own touch (Core.carCollide), every version of
// the knocks, every car as the striker and as the one struck; between two rivals as with the player
{
  const M0 = C.MODELS.find(m => m.id === 'burja') || C.MODELS[0], KVS = [6, 1, 5], g = (c, k) => { const PL = C.panesOf(c.m), L = PL.map((q, i) => [q, i]).filter(x => x[0].g === k && !x[0].h); return !L.length || L.every(x => c.pane.out[x[1]]); };
  const mk = (M, x, z, h, vx, vz, id, pl) => { const c = new C.Car(M, { id, phys: 'cs' }); c.dmgMode = 2; c.isPlayer = !!pl; c.place(x, z, h); c.vx = vx; c.vz = vz; return c; };
  const run = (cv, A, B, sec) => { C.setTest({ cv }); let first = null; for (let i = 0; i < Math.round((sec || 0.3) / DT); i++) { for (const c of [A, B]) { c.x += c.vx * DT; c.z += c.vz * DT; c.h += c.w * DT; } const o = out(A) + out(B), h = C.carCollide(A, B); if (h > 0 && !first) first = { h, n: out(A) + out(B) - o, a: g(A, 0), b: g(B, 1) }; } C.setTest(null); return first; };
  const rear = (MA, MB, v, pl) => { const B = mk(MB, 0, 0, 0, 15, 0, 1), A = mk(MA, -(MA.len + MB.len) / 2 - 0.05, 0.15, 0, 15 + v, 0, 2, pl); return [A, B]; };
  const nos = [], drg = [], riv = [], side = [], dva = [];
  for (const cv of KVS) for (const M of C.MODELS) {
    if (!C.panesOf(M).length) continue;
    for (const [MA, MB] of [[M, M0], [M0, M]]) { const [A, B] = rear(MA, MB, 5, true), f = run(cv, A, B); if (!f || !f.a || !f.b) nos.push(`${cv} ${MA.id}>${MB.id}${f ? '' : ' no touch'}`); }
    { const [A, B] = rear(M, M0, 1.5, true), f = run(cv, A, B); if (!f || out(A) + out(B)) drg.push(`${cv} ${M.id}${f ? '' : ' no touch'}`); }
  }
  for (const cv of KVS) {
    const [A, B] = rear(M0, M0, 5, false), f = run(cv, A, B); if (!f || !f.a || !f.b) riv.push('' + cv);
    // into the left flank of a standing car: a left pane of its, the striker's windscreen; no pane on its right
    const S = mk(M0, 0, 0, 0, 0, 0, 1), T = mk(M0, 0, -(M0.wid + M0.len) / 2 - 0.05, Math.PI / 2, 0, 6, 2, true), q = run(cv, T, S), PL = C.panesOf(M0);
    if (!q || !g(T, 0) || !PL.some((p, i) => p.g === 2 && S.pane.out[i]) || PL.some((p, i) => p.g === 3 && S.pane.out[i])) side.push(cv + ' ' + S.pane.out);
    if (out(S) !== 1 || out(T) !== 1) dva.push(`${cv} ${out(S)} ${out(T)}`);
  }
  check('K1594: into the back at 18 km/h more: the rear window of the one and the windscreen of the other at the first touch, every car both ways, three versions of the knocks', !nos.length, few(nos));
  check('K1594: a rub (5 km/h) breaks none', !drg.length, few(drg));
  check('K1594: the same between two rivals', !riv.length, few(riv));
  check('K1594: into the left flank: a left pane, the striker\'s windscreen, none on the right', !side.length, few(side));
  check('K1594: one crash (0.3 s of touches): one pane a car', !dva.length, few(dva));
  // (the traffic's: a car's nose into the back of a vehicle, 18 km/h: its rear window at once, a vehicle with none back there another pane, a truck none)
  const TR = ['caracoles', 'cusco', 'rastro', 'riohondo'].find(id => C.TRACKS.some(d => d.id === id)), was = Math.random, tb = []; Math.random = seeded(3); let nt = 0;
  const r = new C.Race(new C.Track(C.TRACKS.find(d => d.id === TR)), { numAI: 1, playerGrid: 2, laps: 1, playerModel: M0, assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2, traffic: true }), tf = r.tf; r.start();
  for (const v of tf.veh.slice()) { const M = v.pm || C.PM.GEN[v.p]; if (!M || !C.panesOf(M).length || v.kind > 2) continue; nt++; tf._whole(v);
    const l = -v.len / 2; tf._dent(v, 5, v.x + l * Math.cos(v.h), v.z + l * Math.sin(v.h), 1300); const PL = C.panesOf(M), big = (v.p === 2 || v.p > 4) && !v.pm, o = (i) => big ? (v.pn ? v.pn[0] : 0) >> i & 1 : v.car && v.car.pane.out[i], has = PL.some(q => q.g === 1);
    if (PL.some((q, i) => q.g === 1 && !q.h && !o(i)) || (has || !big) !== PL.some((q, i) => o(i))) tb.push(M.id); tf._whole(v); }
  Math.random = was;
  check('K1594: the traffic struck from behind at 18 km/h: the rear window at once', nt > 5 && !tb.length, few(tb) || `${nt} vehicles`);
  const c = mk(M0, 0, 0, 0, 0, 0, 1), st0 = state(c), hl = M0.len / 2; C.paneHit(c, C.PANE.v - 0.01, hl, 0); const a0 = out(c); C.paneHit(c, C.PANE.v, hl, 0); const a1 = out(c);
  { const bad = []; for (const real of [0, 1]) { C.setTest(real ? { cv: 6 } : null); for (const v of tf.veh.filter(o => (o.p === 2 || o.p > 4) && !o.pm)) { tf._whole(v);
    const W = C.PM.GEN[v.p].panes.findIndex(q => q.id === 'W'), at = (k, e) => { const l = e * v.len / 2; tf._dent(v, k / 3.6, v.x + l * Math.cos(v.h), v.z + l * Math.sin(v.h), 1300); return [(v.pn ? v.pn[0] : 0) >> W & 1, (v.pn ? v.pn[2] : 0) >> W & 1]; };
    const a = at(12, 1), u = v.ud ? v.ud[0] : 0, b = at(35, 1), c0 = at(80, -1), d = at(80, 1); if (a + '' !== '0,1' || !(u >= 0.1) || b + '' !== '0,1' || c0[0] || real && !d[0]) bad.push([v.p, real, a, u, b, c0, d].join(' ')); tf._whole(v); if (v.pn.some(x => x)) bad.push('whole ' + v.p); } }
    C.setTest(null); check('K1613: a bus, a semi: the windscreen (laminated) cracks at 12 and 35 km/h and stays in, a hard knock in the face takes it out', !bad.length, bad.slice(0, 4).join(' | ')); }
  check('K1594: the threshold is PANE.v; the pane alone, no damage', a0 === 0 && a1 === 1 && g(c, 0) && state(c) === st0, `${a0} ${a1}`);
}

console.log(`\n${n - bad}/${n} checks passed`);
process.exit(bad ? 1 : 0);
