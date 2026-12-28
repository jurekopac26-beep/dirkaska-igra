// Tekmec, ki ga udarec ali zanos nese proti robu ceste (AIE, aiRunOff v js/core.js), brez brskalnika:
// - napoved, koliko čez rob ga še zanese, če odslej zavija z vsem oprijemom: na ravni cesti in v krogu enaka natančnemu izračunu, zrcalno enaka,
//   brez napovedi za avto, ki čez cesto skoraj ne gre; nos, zasukan čez smer vožnje proti robu, vleče avto tja, dokler se ne vrne (samo klasična)
// - pedali: od AIE.a do AIE.b plin zvezno pada na nič in zavora raste do AIE.brk; prvih AIE.t0 s po semaforju in do hitrosti AIE.v0 nič; voznik,
//   ki ni tekmec na progi (avtopilot igralca, varnostni avto, policija, boksi, avto v cilju), vozi do številke enako kot brez pravila
// - sam na progi vozi tekmec na petih progah do številke enako kot brez pravila (klasična fizika): pravilo ne poseže v običajno vožnjo
// - umetni sunki proti robu (kot bočni udarec v ovinku) na Spa in treh gorskih progah: čez 2 m od asfalta pride vsaj za polovico manj avtov
//   node tests/tekmeci-zanos.test.js
// @run 15 s
// @run with ^js/core\.js$
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore(), A = C.AIE, VD = A.vd;
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const rule = (on) => { A.vd = on ? VD : Infinity; };   // (Infinity: the rule never sees anyone moving across the road)
const track = (id) => new C.Track(C.TRACKS.find((d) => d.id === id));

// --- napoved ---
// a road of half-width W with samples every metre: straight (R = 0) along +x, or a circle of radius R turning towards +z
function road(W, R) {
  const N = 2000, T = { N, len: N, px: [], pz: [], tx: [], tz: [], nx: [], nz: [], k: [], wAt: () => W, idx: (s) => ((Math.floor(s) % N) + N) % N };
  for (let i = 0; i < N; i++) {
    const a = R ? i / R : 0; T.tx.push(Math.cos(a)); T.tz.push(Math.sin(a)); T.nx.push(-Math.sin(a)); T.nz.push(Math.cos(a)); T.k.push(R ? 1 / R : 0);
    T.px.push(R ? R * Math.sin(a) : i); T.pz.push(R ? R * (1 - Math.cos(a)) : 0);
  }
  return T;
}
// a car at distance s, d across, moving at v m/s at th rad from the road, with the path rate w; beta: its way less its nose (rad)
function put(T, s, d, v, th, w, beta = 0, phys = 'cs') {
  const i = T.idx(s), a = Math.atan2(T.tz[i], T.tx[i]) + th;
  return { x: T.px[i] + T.nx[i] * d, z: T.pz[i] + T.nz[i] * d, vx: v * Math.cos(a), vz: v * Math.sin(a), csWcap: w, beta, phys, q: { s, d, i, tx: T.tx[i], tz: T.tz[i] } };
}
{
  const T = road(6.5, 0), E = [];
  // straight on for the 0.1 s before the tyres bite, then an arc of radius v / w until it runs along the road
  for (const v of [15, 25, 40]) for (const deg of [6, 10, 14]) for (const w of [0.4, 0.7]) {
    const th = deg * Math.PI / 180; if (v * Math.sin(th) <= VD || th / w > 1.3) continue;
    const m = C.aiRunOff(put(T, 500, 2, v, th, w), T, v); E.push([Math.abs(m - (2 + v * Math.sin(th) * 0.1 + v / w * (1 - Math.cos(th)) - 6.5)), m, C.aiRunOff(put(T, 500, -2, v, -th, w), T, v)]);
  }
  const e = Math.max(...E.map((x) => x[0])), z = Math.max(...E.map((x) => Math.abs(x[1] - x[2])));
  check('raven cesta: napoved do 5 cm enaka natančnemu izračunu', E.length > 8 && e < 0.05, `${E.length} primerov, največ ${e.toFixed(3)} m`);
  check('levo in desno zrcalno enako', z < 1e-9, `največ ${z.toExponential(1)} m`);
  check('avto, ki čez cesto skoraj ne gre, nima napovedi', C.aiRunOff(put(T, 500, 6, 30, 0.04, 0.5), T, 30) === -Infinity && C.aiRunOff(put(T, 500, 6, 30, 0.06, 0.5), T, 30) > -1);
  // the nose thrown past the way toward the edge: the way turns after it until it is back (CSK.rateN), then as above (whole steps: up to 25 cm too far, never too near)
  const L = [];
  for (const v of [15, 25]) for (const deg of [7, 10]) for (const b of [0.2, 0.4, 0.6]) for (const w of [0.4, 0.6]) {
    const th = deg * Math.PI / 180, lag = b / C.CSK.rateN; if ((th + w * lag) / w + lag + 0.1 > 1.4) continue;
    let y = 2, a = th, far = -99; for (let t = 0; t < 1.5; t += 0.001) { if (t < lag) a += w * 0.001; else if (t >= lag + 0.1) a -= w * 0.001; y += v * Math.sin(a) * 0.001; far = Math.max(far, y - 6.5); }
    const m = C.aiRunOff(put(T, 500, 2, v, th, w, -b), T, v), z = C.aiRunOff(put(T, 500, -2, v, -th, w, b), T, v);
    L.push([m - far, m - C.aiRunOff(put(T, 500, 2, v, th, w), T, v), Math.abs(m - z)]);
  }
  const f = Math.max(...L.map((x) => x[0])), f0 = Math.min(...L.map((x) => x[0])), g = Math.min(...L.map((x) => x[1])), z0 = C.aiRunOff(put(T, 500, 2, 25, 0.12, 0.5), T, 25);
  check('nos, zasukan proti robu, vleče avto tja, dokler se ne vrne: do 30 cm dlje kot drobni koraki, nikoli bliže, zrcalno enako; stran od roba in v Novi kot brez zasuka',
    L.length > 12 && f < 0.3 && f0 > 0 && g > 0.5 && L.every((x) => x[2] < 1e-9) && [['cs', 0.4], ['nova', -0.4], ['nova', 0.4]].every(([p, b]) => C.aiRunOff(put(T, 500, 2, 25, 0.12, 0.5, b, p), T, 25) === z0), `${L.length} primerov, od drobnih korakov ${f0.toFixed(2)} do ${f.toFixed(2)} m dlje; nos zanese avto vsaj ${g.toFixed(2)} m dlje`);
}
{
  // the same on a circle, against small steps: the outside (d < 0) and the inside edge
  const R = 80, W = 5, T = road(W, R), E = [];
  for (const v of [18, 24]) for (const w of [0.35, 0.6]) for (const deg of [-14, -8, 8, 14]) {
    const th = deg * Math.PI / 180, c = put(T, 200, 0, v, th, w), sg = Math.sign(deg), m = C.aiRunOff(c, T, v); if (m === -Infinity) continue;
    let x = c.x, z = c.z, h = Math.atan2(c.vz, c.vx), far = -99, prev = -99;
    for (let t = 0; t < 1.5; t += 0.001) { if (t >= 0.1) h -= sg * w * 0.001; x += v * Math.cos(h) * 0.001; z += v * Math.sin(h) * 0.001; const o = sg * (R - Math.hypot(x, z - R)) - W; if (o < prev - 1e-6) break; prev = o; far = Math.max(far, o); }
    E.push([Math.abs(m - far), deg, v, w, m, far]);
  }
  const w = E.reduce((a, b) => (b[0] > a[0] ? b : a));
  check('v krogu (polmer 80 m): do 20 cm enaka drobnim korakom, na obe strani', E.length >= 12 && w[0] < 0.2, `${E.length} primerov, največ ${w[0].toFixed(3)} m (${w.slice(1).map((x) => +x.toFixed(2)).join(', ')})`);
}

// --- pedali ---
{
  const T = track('spa'); Math.random = seeded(3);
  const r = new C.Race(T, { numAI: 1, noPlayer: true, phys: 'cs', rain: 0, laps: 9, playerModel: C.MODELS[4], assist: 2, seed: 11, difficulty: 1, damage: 0 }); r.start();
  const c = r.cars[0]; let k = 0;
  const flat = () => { for (let j = 0; j < 90; j += 5) if (Math.abs(T.k[T.idx(c.q.s + j)]) > 0.0015) return false; return r.time > A.t0 && c.vl > 45 && c.inThr > 0.9; };
  for (; k < 120 * 90 && !flat(); k++) { Math.random = seeded(1000 + k); r.step(DT); }
  const q0 = Object.assign({}, c.q), h0 = c.h, v = Math.hypot(c.vx, c.vz), w = T.wAt(q0.i), a0 = Math.atan2(q0.tz, q0.tx), keep = { wPath: c.wPath, cap: c.csWcap };
  // the car 1 m inside the edge (side sg), its way deg degrees toward it, at vel m/s: the pedals aiControl gives it
  const ped = (sg, deg, set, vel = v) => {
    const a = a0 + sg * deg * Math.PI / 180, d = sg * (w - 1); c.x = T.px[q0.i] + T.nx[q0.i] * d; c.z = T.pz[q0.i] + T.nz[q0.i] * d; T.query(c.x, c.z, q0.i, c.q);
    c.vx = vel * Math.cos(a); c.vz = vel * Math.sin(a); c.h = a; c.beta = 0; c.w = 0; c.wPath = keep.wPath; c.csWcap = keep.cap; const o = {}; for (const p in set) { o[p] = c[p]; c[p] = set[p]; }
    const m = C.aiRunOff(c, T, vel); C.aiControl(c, r, DT); const out = { thr: c.inThr, brk: c.inBrk, m }; for (const p in o) c[p] = o[p]; return out;
  };
  check('Spa: ravnina s polnim plinom', k < 120 * 90, `s = ${q0.s.toFixed(0)} m, ${(v * 3.6).toFixed(0)} km/h, oprijem ${(keep.cap * v).toFixed(1)} m/s²`);
  const P = [], M = []; for (let g = 0; g <= 48; g++) { P.push(ped(1, g / 4, null)); M.push(ped(-1, g / 4, null)); }
  const last = P[48]; rule(0); const off = ped(1, 12, null), on0 = ped(1, 0, null); rule(1);
  check('naravnost: pedala kot brez pravila', P[0].thr === on0.thr && P[0].brk === on0.brk && P[0].thr > 0.9, `plin ${P[0].thr.toFixed(2)}, zavora ${P[0].brk.toFixed(2)}`);
  check('12 stopinj proti robu: brez plina, zavora AIE.brk (brez pravila plin ostane)', last.m > A.b && last.thr === 0 && last.brk >= A.brk - 1e-9 && off.thr > 0.3, `napoved ${last.m.toFixed(1)} m čez rob, plin ${last.thr.toFixed(2)}, zavora ${last.brk.toFixed(2)}; brez pravila plin ${off.thr.toFixed(2)}, zavora ${off.brk.toFixed(2)}`);
  const mono = (L) => L.every((p, i) => !i || (p.m >= L[i - 1].m - 1e-9 && p.brk >= L[i - 1].brk - 1e-9 && p.thr <= L[i - 1].thr + 1e-9)), soft = (L) => L.filter((p) => p.m > A.a && p.m < A.b && p.brk > 0.01 && p.brk < A.brk - 0.01).length;
  check('prehod je zvezen: večji kot, manj plina in več zavore, vmesne vrednosti na obeh straneh', mono(P) && mono(M) && soft(P) > 0 && soft(M) > 0, `vmesnih ${soft(P)} in ${soft(M)}`);
  // the crowd of the start (AIE.t0 s after the lights) and walking pace (AIE.v0): the pedals as without the rule, past both of them all of it (little grip: all of them past the edge)
  const t9 = r.time, gate = [[A.t0 - 0.01, v, 0], [A.t0, v, 1], [t9, A.v0 - 0.01, 0], [t9, A.v0 + 0.5, 1]].map(([t, u, on]) => {
    const set = { vl: u, csWcap: 0.05 }; let a, b; r.time = t; rule(0); try { a = ped(1, 20, set, u); rule(1); b = ped(1, 20, set, u); } finally { rule(1); r.time = t9; }
    return { ok: b.m > A.b && a.thr > 0.2 && (on ? b.thr === 0 && b.brk >= A.brk - 1e-9 : b.thr === a.thr && b.brk === a.brk), s: `${t.toFixed(2)} s, ${u.toFixed(1)} m/s: ${b.thr.toFixed(2)}/${b.brk.toFixed(2)}` };
  });
  check('prvih AIE.t0 s po semaforju in do AIE.v0 kot brez pravila, potem v celoti', t9 > A.t0 && gate.every((x) => x.ok), 'plin/zavora: ' + gate.map((x) => x.s).join('; '));
  // whoever is not a rival racing on the road: the same pedals to the digit with the rule and without it
  const diff = []; for (const set of [{ isPlayer: true }, { sc: true }, { police: true }, { inPit: true }, { pitWant: true }, { pitG: {} }, { finished: true }]) {
    let a, b; try { a = ped(1, 12, set); rule(0); b = ped(1, 12, set); } finally { rule(1); } if (a.thr !== b.thr || a.brk !== b.brk) diff.push(Object.keys(set)[0]);
  }
  check('avtopilot igralca, varnostni avto, policija, boksi, avto v cilju: enako kot brez pravila', !diff.length, diff.join(', '));
  c.h = h0;
}

// --- sam na progi ---
{
  const run = (T, on, sec) => {
    rule(on); Math.random = seeded(3); const r = new C.Race(T, { numAI: 1, noPlayer: true, phys: 'cs', rain: 0, laps: 9, playerModel: C.MODELS[4], assist: 2, seed: 11, difficulty: 1, tt: false }); r.start(); const c = r.cars[0], h = [];
    for (let k = 0; k < sec * 120; k++) { Math.random = seeded(1000 + k); r.step(DT); if (k % 60 === 0) h.push(c.x, c.z, c.h, c.vl, c.inThr, c.inBrk); }
    rule(1); return h.join();
  };
  const diff = ['spa', 'trebevic', 'sacalobra', 'izoard', 'kotor'].filter((id) => { const T = track(id); return run(T, 1, 120) !== run(T, 0, 120); });
  check('sam na progi (spa, trebevic, sacalobra, izoard, kotor, 120 s): do številke enako kot brez pravila', !diff.length, diff.join(', '));
}

// --- sunki proti robu ---
// every ~7 s the lone rival gets a knock toward its nearer edge: dv m/s across, dh of nose, dw rad/s of spin; how far past the asphalt in the 3 s after it
function knocks(T, on, dv, dh, dw, sec) {
  rule(on); Math.random = seeded(3); const r = new C.Race(T, { numAI: 1, noPlayer: true, phys: 'cs', rain: 0, laps: 99, playerModel: C.MODELS[4], assist: 2, seed: 11, difficulty: 1, damage: 0, tt: false }); r.start();
  const c = r.cars[0], E = []; let next = 12, end = -1, far = -99;
  for (let k = 0; k < sec * 120; k++) {
    const t = k * DT; Math.random = seeded(1000 + k);
    if (t >= next && end < 0 && c.vl > 15) { const q = c.q, sg = q.d >= 0 ? 1 : -1; c.vx -= q.tz * sg * dv; c.vz += q.tx * sg * dv; c.h += sg * dh; c.w += sg * dw; end = t + 3; far = -99; }
    r.step(DT); if (end > 0) { far = Math.max(far, Math.abs(c.q.d) - T.wAt(c.q.i)); if (t >= end) { E.push(far); end = -1; next = t + 4; } }
  }
  rule(1); return E;
}
{
  const E = [[], []]; for (const id of ['spa', 'sacalobra', 'trebevic', 'izoard']) { const T = track(id); for (const on of [0, 1]) for (const [dv, dg, dw] of [[3, 20, 2], [5, 15, 2]]) E[on].push(...knocks(T, on, dv, dg * Math.PI / 180, dw, 150)); }
  const off = (L) => L.filter((x) => x > 2).length / L.length, mean = (L) => L.reduce((a, x) => a + Math.max(-1, x), 0) / L.length, f = (L) => `${L.length} sunkov, čez 2 m ${(off(L) * 100).toFixed(0)} %, v povprečju ${mean(L).toFixed(2)} m`;
  check('sunki proti robu: čez 2 m od asfalta vsaj za polovico manj avtov, v povprečju vsaj 1 m bližje', E[1].length > 100 && off(E[1]) < 0.5 * off(E[0]) && mean(E[1]) < mean(E[0]) - 1, `brez pravila ${f(E[0])}; s pravilom ${f(E[1])}`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
