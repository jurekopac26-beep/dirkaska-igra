// the track's whole centre line (with the road before the start and after the finish), a point every 5 m, for tools/canaries/build.py: {s0, p}
const { loadCore } = require('../../tests/lib/core.js'); const C = loadCore(), T = new C.Track(C.TRACKS.find(d => d.id === 'canaries')), o = [];
const L = T.N * T.len / T.N; for (let s = 0; s < L; s += 5) { const i = T.idx(s); o.push([+T.px[i].toFixed(2), +T.pz[i].toFixed(2)]); } console.log(JSON.stringify({ s0: T.startS, p: o }));
