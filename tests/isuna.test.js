// Isuna, Butan: a short road of docs/gorske-proge.md (track 17). The checks every such road has (tests/lib/gore.js: the name, the four ways
// to drive it, 3-4.2 km (the landmark's road: the chain bridge before the race's middle; extended 9. 12. 2026 through the village to the road bridge), a road up the valley without a sharp bend, the data of the import, the bends, the legs apart, a whole race and a duel in the traffic on autopilot, the medals)
// and one of its own: the import (tools/proga-uvoz.mjs) reads a GeoTIFF where its pixels are. The Copernicus model's tiepoint is the first pixel's
// centre (PixelIsPoint), WorldCover's its corner (PixelIsArea); read alike, the terrain sat half a pixel (~15 m) off the road.
// Between two tiles (a whole degree) the import interpolates as inside one.
//   node tests/isuna.test.js
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const url = require('url');
const { goreTrack } = require('./lib/gore.js');
const G = goreTrack('isuna', { km: [3, 4.2], valley: true });

// a small GeoTIFF as the import wants it (one 16 x 16 tile, DEFLATE, float32), its north-west tiepoint at 10 E, 51 N, a pixel 1/16 degree, the value of
// pixel (i, j) i + 100 j; raster: GeoKey 1025 (1 area, 2 point, 0 no geokeys). Written as the tool's own downloads (<dir>/cog/): no network.
// o: another tiepoint (lon, lat), pixels to the degree of longitude (W, to 16: the tile stays 16 x 16) or value (f(i, j))
function tiff(dir, name, raster, { lon = 10, lat = 51, W = 16, f = (i, j) => i + 100 * j } = {}) {
  const N = 16, V = new Float32Array(N * N).map((_, k) => f(k % N, Math.floor(k / N))), raw = zlib.deflateSync(Buffer.from(V.buffer));
  const T = [[256, 3, [W]], [257, 3, [N]], [258, 3, [32]], [259, 3, [8]], [322, 3, [N]], [323, 3, [N]], [324, 4, [4096]], [325, 4, [raw.length]], [339, 3, [3]],
    [33550, 12, [1 / W, 1 / N, 0]], [33922, 12, [0, 0, 0, lon, lat, 0]]].concat(raster ? [[34735, 3, [1, 1, 0, 2, 1024, 0, 1, 2, 1025, 0, 1, raster]]] : []);
  const h = Buffer.alloc(4096), size = { 3: 2, 4: 4, 12: 8 }; h.write('II', 0, 'latin1'); h.writeUInt16LE(42, 2); h.writeUInt32LE(8, 4); h.writeUInt16LE(T.length, 8);
  let free = 1024;
  T.forEach(([tag, type, v], k) => {
    const e = 10 + 12 * k; h.writeUInt16LE(tag, e); h.writeUInt16LE(type, e + 2); h.writeUInt32LE(v.length, e + 4);
    let at = e + 8; if (size[type] * v.length > 4) { h.writeUInt32LE(free, at); at = free; free += size[type] * v.length; }
    v.forEach((x, q) => type === 3 ? h.writeUInt16LE(x, at + 2 * q) : type === 4 ? h.writeUInt32LE(x, at + 4 * q) : h.writeDoubleLE(x, at + 8 * q));
  });
  fs.mkdirSync(path.join(dir, 'cog'), { recursive: true }); fs.writeFileSync(path.join(dir, 'cog', name + '.head'), h); fs.writeFileSync(path.join(dir, 'cog', name + '.0_0'), raw);
}
(async () => {
  const { mosaic } = await import(url.pathToFileURL(path.join(__dirname, '..', 'tools', 'proga-uvoz.mjs')).href);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uvoz-')), p = 1 / 16;
  // the value at the place of pixel (5, 3)'s centre, and at a quarter of a pixel east and south of it (between the pixels: + 0.25 + 25)
  const read = async (raster, lon, lat) => { const name = 'r' + raster + '.tif'; tiff(dir, name, raster); const m = await mosaic(() => 'https://example.invalid/' + name, 1, 50.2, 10.2, 50.9, 10.8, dir);
    return [m.lin(lat, lon), m.near(lat, lon), m.lin(lat - p / 4, lon + p / 4)]; };
  const ok = (v) => Math.abs(v[0] - 305) < 1e-6 && v[1] === 305 && Math.abs(v[2] - 330.25) < 1e-6;
  try {
    const point = await read(2, 10 + 5 * p, 51 - 3 * p), area = await read(1, 10 + 5.5 * p, 51 - 3.5 * p), none = await read(0, 10 + 5.5 * p, 51 - 3.5 * p);
    G.check('the import: a PixelIsPoint raster (the height model) read with its tiepoint as the first pixel\'s centre', ok(point), point.join(', '));
    G.check('the import: a PixelIsArea raster (the land cover), or one that does not say, read with its tiepoint as the first pixel\'s corner', ok(area) && ok(none), area.concat(none).join(', '));
    // four tiles round 51 N, 11 E (the northern two with pixels twice as wide, as the model's from 50 degrees on) of one even slope: read right everywhere,
    // the last pixel's centre to the next tile's first too; the box in the north-western tile only, but up to its edges. Then the same with no tile but that one (the sea)
    const slope = (la, lo) => 1000 + 64 * (la - 51) + 32 * (lo - 11), name = (la, lo) => 't' + la + '_' + lo + '.tif', asked = [], real = globalThis.fetch;
    globalThis.fetch = async (u) => { asked.push(u); return { ok: false, status: 404, statusText: 'Not Found' }; };
    try {
      for (const la of [50, 51]) for (const lo of [10, 11]) { const W = la === 51 ? 8 : 16; tiff(dir, name(la, lo), 2, { lon: lo, lat: la + 1, W, f: (i, j) => slope(la + 1 - j * p, lo + i / W) }); }
      const worst = async (urlOf, box, pts) => { const m = await mosaic(urlOf, 1, ...box, dir); return Math.max(...pts.map(([la, lo]) => Math.abs(m.lin(la, lo) - slope(la, lo)))); };
      const d = [-0.12, -0.0625, -0.05, -0.01, 0, 0.01, 0.05], over = d.flatMap(a => d.map(b => [51 + a, 11 + b])), edge = over.filter(([la, lo]) => la >= 51 && lo < 11);
      const all = (la, lo) => 'https://example.invalid/' + name(la, lo), w1 = await worst(all, [50.8, 10.8, 51.2, 11.2], over), w2 = await worst(all, [51, 10.8, 51.2, 10.9999], edge), n0 = asked.length;
      G.check('the import: between two tiles (a whole degree) interpolated as inside one', w1 < 1e-3 && w2 < 1e-3 && n0 === 0, 'off by ' + w1 + ', ' + w2 + '; asked for ' + n0);
      const m = await mosaic((la, lo) => 'https://example.invalid/' + (la === 51 && lo === 10 ? '' : 'none-') + name(la, lo), 1, 51, 10.8, 51.2, 10.9999, dir), v = m.lin(51.01, 10.99), last = slope(51 + p, 11 - 1 / 8);
      G.check('the import: no tile beyond the edge (the open sea): the last pixel\'s height, asked for once each', Math.abs(v - last) < 1e-3 && asked.length === 3, v + ' for ' + last + '; asked for ' + asked.length);
    } finally { globalThis.fetch = real; }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  G.done();
})().catch(e => { console.log('FAIL the import: ' + (e && e.stack || e)); process.exit(1); });
