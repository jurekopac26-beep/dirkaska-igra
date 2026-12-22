// Isuna, Butan: a short road of docs/gorske-proge.md (track 17). The checks every such road has (tests/lib/gore.js: the name, the four ways
// to drive it, 3-4.2 km (the landmark's road: the chain bridge before the race's middle; extended 9. 12. 2026 through the village to the road bridge), a road up the valley without a sharp bend, the data of the import, the bends, the legs apart, a whole race and a duel in the traffic on autopilot, the medals)
// and one of its own: the import (tools/proga-uvoz.mjs) reads a GeoTIFF where its pixels are. The Copernicus model's tiepoint is the first pixel's
// centre (PixelIsPoint), WorldCover's its corner (PixelIsArea); read alike, the terrain sat half a pixel (~15 m) off the road.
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
// pixel (i, j) i + 100 j; raster: GeoKey 1025 (1 area, 2 point, 0 no geokeys). Written as the tool's own downloads (<dir>/cog/): no network
function tiff(dir, name, raster) {
  const N = 16, V = new Float32Array(N * N).map((_, k) => k % N + 100 * Math.floor(k / N)), raw = zlib.deflateSync(Buffer.from(V.buffer));
  const T = [[256, 3, [N]], [257, 3, [N]], [258, 3, [32]], [259, 3, [8]], [322, 3, [N]], [323, 3, [N]], [324, 4, [4096]], [325, 4, [raw.length]], [339, 3, [3]],
    [33550, 12, [1 / N, 1 / N, 0]], [33922, 12, [0, 0, 0, 10, 51, 0]]].concat(raster ? [[34735, 3, [1, 1, 0, 2, 1024, 0, 1, 2, 1025, 0, 1, raster]]] : []);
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
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  G.done();
})().catch(e => { console.log('FAIL the import: ' + (e && e.stack || e)); process.exit(1); });
