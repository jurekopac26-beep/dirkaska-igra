// Izletna cona brez dreves (js/world.js ZALET, 1. 1. 2027, N1): na progah brez ograje ob cesti ne stoji drevo tam, kamor avto zleti s ceste.
// Doseg avta je tu izračunan drugače kot v svetu: ravne poti s ceste so prehojene po korakih četrt metra, do stene ali roba cone. Drevesa za
// steno morajo ostati, gozd za cono pa gost. Od 35 m za ograjo je gozd redkejši, drevesa pa širša (THIN_FAR); ob progi ostanejo v svojem
// merilu, ker se premer debla bere iz njega (trki). Svet je sestavljen v Node, brez brskalnika (tests/lib/svet.js).
//   node tests/izletna-gozd.test.js [id ...]
// @run 110 s
// @run with ^js/world\.js$|^js/(tracks|world-)[^.]*(chamarel|tianmen|kanaba|rastro|katu)|^js/world-prelaz\.js$
'use strict';
const C = require('./lib/core.js').loadCore(), { buildWorld } = require('./lib/svet.js');
let bad = 0;
const check = (name, cond, detail) => { if (!cond) bad++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${detail ? '  ' + detail : ''}`); };
const PAS = 15, ROB = 5, VISOKO = 3.2, KOT = Math.sin(18 * Math.PI / 180);   // (m od asfalta; m za cono; drevo od te višine, m; položnejše poti s ceste ne štejejo)
// Najmanj toliko: [mest v coni, kjer svet hoče drevo in ga avto doseže; dreves v coni za steno; delež posajenih na robu za cono; dreves od roba do 35 m;
// mest za redkejši gozd zadaj]
const NAJMANJ = { chamarel: [400, 60, 0.6, 1200, 3000], tianmen: [120, 120, 0.5, 400, 4500], kanaba: [120, 100, 0.5, 600, 1600], rastro: [100, 150, 0.45, 800, 3300], katu: [12, 2, 0.5, 40, 3000] };

// Ali avto z ravno potjo s ceste pride do (x, z)? Pot se konča, ko je več kot `pas` metrov od asfalta, ko pride nazaj na cesto ali čez konec proge in ob steni.
function doseg(T, x, z, pas) {
  const R = T.rock0 || T.rock, K = T.N - 1;
  for (let k = 0; k < K; k++) {
    if (Math.abs(x - T.px[k]) > 60 || Math.abs(z - T.pz[k]) > 60) continue;
    const s = (x - T.px[k]) * T.nx[k] + (z - T.pz[k]) * T.nz[k] > 0 ? 1 : -1, w = T.wAt(k), A = R && R[s > 0 ? 1 : 0];
    const X = T.px[k] + T.nx[k] * s * w, Z = T.pz[k] + T.nz[k] * s * w, dx = x - X, dz = z - Z, L = Math.hypot(dx, dz);
    if (L > 50 || dx * T.tx[k] + dz * T.tz[k] < 0 || s * (dx * T.nx[k] + dz * T.nz[k]) < L * KOT) continue;   // (naprej in ne preveč vzdolž ceste)
    let j = k, konec = false, pred = A && A[k] > 0 && A[k + 1] > 0 ? true : null;   // (pred: avto je pred steno, ki tu stoji; null: tu je ni. V začetek ograje trči tudi, če je s sredino do 1 m za njo)
    for (let v = 0; v < L && !konec;) { v = Math.min(L, v + 0.25);
      const px = X + dx * v / L, pz = Z + dz * v / L; while (j < K - 1 && (px - T.px[j + 1]) * T.tx[j + 1] + (pz - T.pz[j + 1]) * T.tz[j + 1] >= 0) j++;
      const f = Math.max(0, (px - T.px[j]) * T.tx[j] + (pz - T.pz[j]) * T.tz[j]) / T.ds, n = s * ((px - T.px[j]) * T.nx[j] + (pz - T.pz[j]) * T.nz[j]);
      if (A && A[j] > 0 && A[j + 1] > 0) { const a = A[j] + (A[j + 1] - A[j]) * Math.min(1, f); if (pred == null) pred = n <= a + 1; konec = pred && n > a; pred = n <= a; } else pred = null;
      if (n - T.wAt(j) >= pas || n < T.wAt(j) - 0.5 || (j === K - 1 && (px - T.px[K]) * T.tx[K] + (pz - T.pz[K]) * T.tz[K] > 0)) konec = true; }
    if (!konec) return true;
  }
  return false;
}

const ids = process.argv.slice(2);
for (const id of ids.length ? ids : Object.keys(NAJMANJ)) {
  const V = [], say = console.log, warn = console.warn; console.log = console.warn = () => {};   // V: [x, z, stoji, drevo, šop trave, kolikokrat širše; 0: ne stoji, null: se ne redči]
  const { T, ctx } = buildWorld(C, id, { density: 1, tier: 0, podatki: true, pred(c) {
    const P = c.World.api.IChunks.prototype, add = P.add;
    P.add = function (x, y, z, rot, sxz, sy, ...a) { const k = Math.floor(x / this.size) + ',' + Math.floor(z / this.size), n = (this.map.get(k) || []).length, r = add.call(this, x, y, z, rot, sxz, sy, ...a);
      const B = this.base.boundingBox || (this.base.computeBoundingBox(), this.base.boundingBox);
      if ((B.max.y - B.min.y) * sy >= VISOKO) V.push([x, z, (this.map.get(k) || []).length > n, this.dr * sy >= VISOKO, this.base.userData.drevo === 0, this.th && !a[1] ? ((this.map.get(k) || []).length > n ? this.map.get(k)[n + 4] / sxz : 0) : null]); return r; };
  } });
  console.log = say; console.warn = warn;
  const q = {}, N = NAJMANJ[id]; let mest = 0, zaSteno = 0, rob = 0, robVse = 0, dlje = 0, trava = 0, zadaj = 0, zadajVse = 0, siroka = 0, sirokaOb = 0; const ostala = [], dolga = T.open ? T.finishS - T.startS : T.len;
  for (const [x, z, stoji, drevo, sop, krat] of V) { T.query(x, z, -1, q); const o = Math.abs(q.d) - T.wAt(q.i); if (q.k >= 0 || o < 0) continue;   // (o: m od asfalta najbližjega kraka; stranske ceste ne štejejo)
    if (o < 35 && krat > 1 + 1e-6 && q.s - T.startS > -40 && q.s - T.startS < dolga + 40) sirokaOb++;
    if (o >= 35) { if (krat != null && Math.abs(q.d) - (q.d > 0 ? q.br : q.bl) >= 45) { zadajVse++; if (stoji) { zadaj++; if (Math.abs(krat - 1.4) < 1e-6) siroka++; } } continue; }
    if (!drevo) { if (sop && stoji && o < PAS) trava++; }
    else if (o < PAS) { if (doseg(T, x, z, PAS)) { mest++; if (stoji) ostala.push(`(${x.toFixed(0)}, ${z.toFixed(0)}) ${o.toFixed(1)} m`); } else if (stoji) zaSteno++; }
    else if (o < PAS + ROB) { robVse++; if (stoji) rob++; } else if (stoji) dlje++; }
  check(`${id}: cona meri ${PAS} m od asfalta`, ctx.World.api.IChunks.zaletM === PAS);
  check(`${id}: v dosegu avta ne stoji nobeno drevo`, !ostala.length, `${ostala.length} ${ostala.slice(0, 6).join('; ')}`);
  check(`${id}: brez pravila bi jih v dosegu stalo nekaj`, mest >= N[0], `${mest} mest`);
  check(`${id}: drevesa za steno ostanejo`, zaSteno >= N[1], String(zaSteno));
  check(`${id}: rob gozda za cono je gost`, rob >= robVse * N[2], `${rob} od ${robVse}`);
  check(`${id}: gozd za robom stoji`, dlje >= N[3], String(dlje));
  check(`${id}: gozd zadaj je redkejši, drevesa 1,4-krat širša`, zadajVse >= N[4] && Math.abs(zadaj / zadajVse - 0.45) < 0.05 && siroka === zadaj, `${zadaj} od ${zadajVse}, širših ${siroka}`);
  check(`${id}: drevesa do 35 m od asfalta so v svojem merilu`, !sirokaOb, `${sirokaOb} razširjenih`);
  if (id === 'kanaba') check('kanaba: slonova trava ni drevo in ostane tudi v coni', trava > 0, String(trava));
}
process.exit(bad ? 1 : 0);
