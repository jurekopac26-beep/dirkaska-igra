// dumps the game's Monaco track (centre line, heights, barrier offsets) for the comparison with OSM
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = process.argv[2], out = process.argv[3];
const ctx = { console, Math, Float32Array, Float64Array, Int32Array, Uint8Array, Uint16Array, Int16Array, Uint32Array, Int8Array, performance: { now: () => 0 }, setTimeout, clearTimeout };
ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['js/tracks/monaco.js', 'js/core.js']) { try { vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f }); } catch (e) { console.log('ERR', f, e.message.slice(0, 200)); } }
const Core = ctx.Core || vm.runInContext('typeof Core!=="undefined"?Core:null', ctx);
const def = (Core.TRACKS || ctx.TRACK_DEFS).find(d => d.id === 'monaco'), T = new Core.Track(def);
console.log('N', T.N, 'ds', T.ds, 'len', T.len, 'startS', T.startS, 'w', T.w, Object.keys(T).slice(0, 60).join(' '));
const P = []; for (let i = 0; i < T.N; i++) P.push([+T.px[i].toFixed(2), +T.pz[i].toFixed(2), +T.hy[i].toFixed(2), +T.bl[i].toFixed(2), +T.br[i].toFixed(2), +T.nx[i].toFixed(4), +T.nz[i].toFixed(4)]);
fs.writeFileSync(out, JSON.stringify({ N: T.N, ds: T.ds, len: T.len, startS: T.startS, w: T.w, tunnel: def.tunnel, pts: P }));
