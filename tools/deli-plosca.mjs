// The garage's parts (docs/deli.md): the plate the user confirms, from the real game (Render.carShot with car.deli). Per element: the stock
// part and three wider views (the race camera behind the car, the whole car), then its options to buy (25. 12. 2026: three, with the
// car's own four; the paint and the numbers 16: 4 pages x 4) with their names, prices
// and what they give (js/data/deli.js). Into test-results/deli/<car>-<elements>.jpg, 1600 px wide (one picture per sklop's step).
//   node tools/deli-plosca.mjs krilo,platisca,zarometi [--car kolibri] [--ns 1,6,11,16] [--title "…"] [--color 0x2f6fd6] [--compact] [--ask "…|…"]
// --compact: every element in two rows of nine small pictures (a whole sklop on one plate), --ask: questions for the user at its end
// --stirje: one plate per element, all four options side by side, a row for each of the cars (--car kolibri,panter,titan [--out docs/slike/…]: .webp there)
// The cameras (VIEWS, car frame in metres: x forward, y up, z right) are KOLIBRI's; on another car they are scaled by its length, height
// and width. A new element gets its close-up in VIEWS (two cameras: the tile in two halves, e.g. the tow hooks front and rear, the tail lamps off and lit (brake); else the whole car from the front or the rear three quarters, by REAR) and which
// options the top row shows in TOP. --ns 1,6,11,16: only those options (a row of 4 each: a smaller plate, e.g. a category of cars).
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import { serve, launch, openGame } from '../tests/browser/lib.mjs';

const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), flag = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null; };
const compact = args.includes('--compact') ? (args.splice(args.indexOf('--compact'), 1), true) : false, ask = (flag('--ask') || '').split('|').filter(Boolean);
const has = (k) => args.includes(k) ? (args.splice(args.indexOf(k), 1), true) : false, table = has('--tabla'), four = has('--stirje') || table, outDir = flag('--out'), VIEW = flag('--view');   // (--tabla: a board a car, a row an element; --view car34r: another camera of VIEWS for every element)
let car = flag('--car') || 'kolibri'; const cars = car.split(','); car = cars[0]; const title = flag('--title'), color = parseInt(flag('--color') || '0x2f6fd6'), NS = (flag('--ns') || '').split(',').filter(Boolean).map(Number);
const els = (args[0] || '').split(',').filter(Boolean);
if (!els.length || NS.some(n => !(n >= 1 && n <= 16))) { console.log('usage: node tools/deli-plosca.mjs <element[,element …]> [--car kolibri] [--ns 1,6,11,16] [--title "…"] [--color 0xRRGGBB]'); process.exit(2); }

const VIEWS = {
  krilo: { p: [-4.35, 2.3, 2.45], t: [-0.95, 1.1, 0.08], fov: 32 },
  platisca: { p: [2.3, 0.5, 3.05], t: [1.15, 0.31, 0.62], fov: 17.5 },
  zarometi: { p: [3.55, 1.08, 1.75], t: [1.66, 0.67, 0.06], fov: 17 },
  streha: { p: [-3.3, 3.3, 2.3], t: [-0.6, 1.3, 0], fov: 30 },   // (sklop 2 · streha: js/deli/streha.js)
  stresna_zajemalka: { p: [3.0, 2.0, 1.3], t: [-0.15, 1.42, 0], fov: 14 },
  antena: { p: [-3.7, 2.5, 2.4], t: [-1.05, 1.74, 0.08], fov: 22 },
  zaluzije: { p: [-4.3, 1.75, 1.7], t: [-1.62, 1.1, 0], fov: 18 },
  ogledala: { p: [1.75, 1.02, 2.4], t: [0.76, 0.93, 0.76], fov: 15 },
  vrata: { p: [-1.6, 1.3, 3.0], t: [0.2, 0.85, 0.72], fov: 30 },
  zavore: { p: [1.85, 0.42, 1.75], t: [1.16, 0.28, 0.7], fov: 16.5 },
  matice: { p: [1.55, 0.34, 1.62], t: [1.16, 0.27, 0.74], fov: 11 },
  spojler_spredaj: { p: [4.2, 0.85, 2.3], t: [1.35, 0.32, 0.1], fov: 27 },
  spojler_strani: { p: [1.6, 0.7, 4.4], t: [0, 0.3, 0.5], fov: 30 },
  spojler_zadaj: { p: [-4.2, 0.75, 2.3], t: [-1.35, 0.32, 0.1], fov: 27 },
  hauba: { p: [4.1, 2.75, 2.1], t: [1.2, 0.86, 0], fov: 27 },
  maska: { p: [3.8, 0.9, 0.75], t: [1.68, 0.68, 0], fov: 21 },
  zmigavci: { p: [3.5, 0.85, 1.75], t: [1.4, 0.56, 0.5], fov: 24 },   // (the front's indicator and the fender's repeater)
  relijske_luci: { p: [4.5, 1.8, 2.7], t: [0.85, 0.97, 0], fov: 31 },   // (the bumper, the nose, the roof's front edge)
  zadnje_luci: [{ p: [-3.7, 0.95, 2.0], t: [-1.65, 0.7, 0.62], fov: 12 }, { p: [-3.7, 0.95, 2.0], t: [-1.65, 0.7, 0.62], fov: 12, brake: true }],   // (off, lit as when braking)
  auspuh: { p: [-3.4, 0.68, -1.0], t: [-1.62, 0.26, -0.06], fov: 24 },
  prtljaznik: { p: [-4.4, 1.5, 1.2], t: [-1.62, 0.92, 0], fov: 25 },
  vlecne_kljuke: [{ p: [3.0, 0.5, 1.9], t: [1.66, 0.3, 0.52], fov: 17 }, { p: [-3.0, 0.5, 1.9], t: [-1.65, 0.3, 0.4], fov: 17 }],   // (two halves: the front, the rear)
  lovilci_blata: { p: [-4.0, 0.55, 2.0], t: [-1.3, 0.2, 0.62], fov: 22 },
  chase: { p: [-6.0, 2.15, 0], t: [0.4, 1.02, 0], fov: 29 },   // (as the game's camera behind the car sees it)
  car34f: { p: [5.2, 2.2, 4.3], t: [0.05, 0.68, 0], fov: 21 },   // (the whole car, front three quarters)
  car34r: { p: [-5.2, 2.3, 4.3], t: [-0.05, 0.72, 0], fov: 21 },   // (the whole car, rear three quarters)
  // (sklop 3: barve, js/deli/barve.js; the hidden parts, js/deli/skriti.js, on the car drawn see-through: GHOST)
  crte: { p: [-3.7, 3.2, 3.7], t: [0.15, 0.75, 0], fov: 32 },
  nalepke: { p: [3.9, 2.7, 4.3], t: [0.2, 0.7, 0], fov: 30 },
  soncni_pas: { p: [4.3, 2.0, 1.3], t: [0.25, 1.15, 0], fov: 18 },
  celjusti: { p: [1.8, 0.42, 2.25], t: [1.15, 0.31, 0.64], fov: 15 },
  gume: { p: [2.3, 0.55, 3.05], t: [1.15, 0.3, 0.62], fov: 20 },
  luc_pod_avtom: { p: [3.4, 1.0, 4.4], t: [0, 0.2, 0], fov: 36 },
  zatemnitev: { p: [-4.6, 1.9, 3.4], t: [-0.3, 0.95, 0], fov: 26 },
  bay: { p: [3.3, 2.5, 2.3], t: [1.12, 0.48, 0], fov: 26 },
  arches: { p: [2.4, 2.2, 3.6], t: [0, 0.42, 0], fov: 36 },
  zamasek: { p: [-0.85, 0.95, 2.4], t: [-1.36, 0.74, 0.82], fov: 13 },   // (KOLIBRI's sizes: scaled to its own length and width, the cap at x -1.25, z 0.73)
  dim_gum: { p: [-2.4, 1.2, 3.0], t: [-1.18, 0.3, 0.45], fov: 22 },
};
const GHOST = { filter_zraka: 'bay', cip: 'bay', turbo: 'bay', akumulator: 'bay', vzmeti: 'arches', amortizerji: 'arches', stabilizatorji: 'arches', dim_gum: 'dim_gum' };
const REAR = ['zamasek', 'krilo', 'spojler_zadaj', 'zadnje_luci', 'auspuh', 'prtljaznik', 'vlecne_kljuke', 'lovilci_blata', 'zaluzije'];
const TOP = { krilo: { view: 'chase', ns: [5, 10, 16] }, streha: { view: 'chase', ns: [1, 8, 16] }, stresna_zajemalka: { view: 'chase', ns: [5, 13, 16] }, zaluzije: { view: 'chase', ns: [1, 9, 16] }, antena: { view: 'car34r', ns: [4, 9, 16] },
  ogledala: { view: 'car34f', ns: [5, 13, 16] }, zavore: { view: 'platisca', ns: [4, 9, 13] }, matice: { view: 'platisca', ns: [2, 7, 14] }, spojler_spredaj: { view: 'car34f', ns: [1, 7, 16] }, spojler_strani: { view: 'car34f', ns: [1, 7, 16] }, spojler_zadaj: { view: 'car34r', ns: [1, 7, 16] },
  crte: { view: 'chase', ns: [3, 11, 14] }, nalepke: { view: 'car34f', ns: [9, 13, 14] }, luc_pod_avtom: { view: 'chase', ns: [5, 11, 16] }, barva: { view: 'car34f', ns: [5, 10, 14] } };   // (else the whole car, options 4, 9, 16)
const TW = 400, TH = 236;

const srv = await serve(ROOT), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 1, carDet: 'high' }, { width: 960, height: 540 }, { seed: 11 });
  await page.evaluate(async () => { window.__game.onAction('to-car'); await new Promise(r => setTimeout(r, 400)); });   // (the showroom exists)
  const model = (id) => page.evaluate((id) => { const m = Core.MODELS.find(m => m.id === id); return m && { len: m.len, wid: m.wid, ht: Render.kitInfo(id) ? Render.kitInfo(id).bbox.max[1] : { formula: 1.06, lm: 1.16, truck: 1.95 }[id] || 1.4, mounts: Object.keys((m.def && m.def.mounts) || {}), roof: m.def && m.def.mounts && m.def.mounts.krilo && m.def.mounts.krilo.v === 'tovornjak' && m.def.mounts.krilo.x, wing: m.def && m.def.mounts && (a => a && a.rods && /^fender/.test(a.part || '') ? [a.x, a.z] : null)(m.def.mounts.antena), lamp: m.def && m.def.mounts && m.def.mounts.zarometi ? [m.def.mounts.zarometi.x, m.def.mounts.zarometi.yc] : null, cap: m.def && m.def.mounts && m.def.mounts.zamasek || null, tail: (a => a ? [a.x, a.yc, a.zc] : null)(m.def && m.def.mounts && m.def.mounts.zadnje_luci), tow: (a => a ? [a.f, a.r] : null)(m.def && m.def.mounts && m.def.mounts.vlecne_kljuke) }; }, id);
  let M = await model(car); if (!M) throw new Error('no such vehicle: ' + car);
  const K = { len: 3.7, wid: 1.65, ht: 1.36 }, sc = (v) => [v[0] * M.len / K.len, v[1] * M.ht / K.ht, v[2] * M.wid / K.wid];   // (KOLIBRI's size: its cameras on another car)
  const cam = (el) => { const v = VIEWS[VIEW] || VIEWS[GHOST[el] || el] || VIEWS[REAR.includes(el) ? 'car34r' : 'car34f'], f = (v) => { const p = sc(v.p), t = sc(v.t);
      if (el === 'krilo' && Number.isFinite(M.roof)) { const h = Math.min(M.ht, 3.1); return { p: [M.roof + 6.4, h + 1.7, 4.7], t: [M.roof + 0.5, h + 0.05, 0], fov: 29 }; }   // (a lorry's deflector: on its cab's roof)
      if (el === 'antena' && M.wing) { const [x, z] = M.wing, s = Math.sign(z) || 1, y = 0.62 * M.ht; return { p: [x + 2.1, y + 0.75, z + s * 2.3], t: [x - 0.08, y + 0.5, z], fov: 29 }; }   // (the aerial on a front wing, MEDVED's: aimed at its foot, from its own side)
      if (el === 'zamasek' && M.cap) { const c = M.cap, s = Math.sign(c.z) || 1; return c.top ? { p: [c.x - 0.9, c.y + 1.1, c.z + 0.9], t: [c.x, c.y, c.z], fov: 15 } : { p: [c.x + 0.4, c.y + 0.21, c.z + s * 1.67], t: [c.x - 0.02, c.y, c.z], fov: 15 }; }   // (aimed at the car's own cap, from its side)
      if (el === 'relijske_luci' && M.ht > 2.4) return { p: [p[0] * 1.06, p[1], p[2] * 1.06], t: [t[0], t[1] * 0.78, 0], fov: 37 };   // (a lorry: down to its bumper)
      if (el === 'zarometi' && M.lamp) { const d = [M.lamp[0] - t[0], M.lamp[1] - t[1], 0]; return { p: p.map((q, i) => q + d[i]), t: t.map((q, i) => q + d[i]), fov: v.fov, brake: v.brake }; }   // (aimed at the car's lamps: their face's x, their height)
      if (el === 'zadnje_luci' && M.tail) { const [x, y, z] = M.tail; if (M.ht > 2.4) return { p: [x - 3.1, y + 0.45, z + 1.5], t: [x, y, z - 0.06], fov: 15, brake: v.brake };   // (a lorry: at its own tail lamps, low on the frame)
        const d = [x - t[0], y - t[1], z - t[2]]; return { p: p.map((q, i) => q + d[i]), t: t.map((q, i) => q + d[i]), fov: v.fov, brake: v.brake }; }
      if (el === 'vlecne_kljuke' && M.tow) { const d = Math.sign(t[0]), a = M.tow[d > 0 ? 0 : 1], s = a && Math.sign(a[2]) || 1, k = M.ht > 2.4 ? 1.4 : 1; if (a) return { p: [a[0] + d * 1.5 * k, a[1] + 0.3 * k, a[2] + s * 1.15 * k], t: [a[0], a[1] - 0.02, a[2] - s * 0.05], fov: 20 }; }   // (at the car's own points, from their side)
      return { p, t, fov: v.fov, brake: v.brake }; };
    return Array.isArray(v) ? v.map(f) : [f(v)]; };
  const shot = (view, deli) => page.evaluate(({ car, color, cs, deli, ghost }) => {   // (a view of two cameras: two halves side by side)
    const o = document.createElement('canvas'); o.width = 400; o.height = 236; const x = o.getContext('2d'); x.imageSmoothingQuality = 'high';
    cs.forEach((c, i) => { const w = 400 / cs.length, s = Render.carShot({ id: car, deli, color, cam: c, w: w * 2, h: 472, grid: false, brake: !!c.brake, ghost }); x.drawImage(s, i * w, 0, w, 236); });
    if (cs.length > 1) { x.fillStyle = '#0d1117'; x.fillRect(199, 0, 2, 236); }
    return o.toDataURL('image/jpeg', 0.9);
  }, { car, color, cs: cam(view), deli, ghost: GHOST[view] ? [view, deli ? deli[view] || 0 : 0] : null });
  const DATA = await page.evaluate(() => DELI.DATA.elementi), sections = [];
  if (four) {   // (--stirje: the car's own and the three to buy, a row a car)
    const row = async (id, el) => { const E = DATA.find(e => e.id === el), t = []; if (!E || !E.stari) throw new Error('no four options: ' + el);
      car = id; M = await model(id); if (!M) throw new Error('no such vehicle: ' + id); if (!M.mounts.includes(el)) console.log(id + ' has no mount for ' + el);
      const imena = await page.evaluate(({ id, el }) => [0, 1, 2, 3].map(j => { const q = DELI.ime && DELI.ime(Core.MODELS.find(m => m.id === id), el, j); return q ? q[0] : null; }), { id, el });   // (a lorry's deflector is no wing)
      for (const [j, m] of E.kategorije[0].moznosti.entries()) t.push({ src: await shot(el, m.n ? { [el]: m.n } : null), name: imena[j] || m.ime, price: m.n ? m.cena_eur.toLocaleString('de-DE') + ' €' : 'serijski', stat: m.kaj_nudi });
      return { id: table ? E.element : id, name: E.element, t }; };
    for (const one of table ? cars : els) { const rows = []; for (const o of table ? els : cars) rows.push(await row(table ? one : o, table ? o : one));
      const src = await page.evaluate(async ({ rows, head, all }) => { const TW = 400, TH = 236, HD = 44, CH = all ? 46 : 0, c = document.createElement('canvas'); c.width = 4 * TW; c.height = HD + rows.length * (TH + 4 + CH); const x = c.getContext('2d');
        x.fillStyle = '#0d1117'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#ffd34d'; x.font = 'bold 26px sans-serif'; x.fillText(head, 12, 31);
        const img = (src) => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.src = src; });
        for (let r = 0; r < rows.length; r++) for (let k = 0; k < 4; k++) { const t = rows[r].t[k], cx = k * TW, cy = HD + r * (TH + 4 + CH); x.drawImage(await img(t.src), cx + 2, cy + CH, TW - 4, TH);
          x.fillStyle = 'rgba(8,12,18,0.72)'; x.fillRect(cx + 2, cy, TW - 4, r && !all ? 24 : 46); x.fillStyle = '#fff'; x.font = 'bold 16px sans-serif'; x.fillText(r && !all ? rows[r].id.toUpperCase() : (k + 1) + ' · ' + t.name, cx + 10, cy + 18);
          if (!r || all) { x.fillStyle = '#ffd34d'; x.textAlign = 'right'; x.fillText(t.price, cx + TW - 10, cy + 18); x.textAlign = 'left'; x.fillStyle = '#e8f1fa'; x.font = '14px sans-serif'; x.fillText(rows[r].id.toUpperCase() + (t.stat ? ' · ' + t.stat : ''), cx + 10, cy + 38); } }
        return c.toDataURL('image/webp', 0.8); }, { rows, head: title || (table ? await page.evaluate(id => Core.MODELS.find(m => m.id === id).name, one) : rows[0].name), all: table });
      const f = path.join(ROOT, outDir || 'test-results/deli', (table ? 'tabla-' : 'stirje-') + one + '.webp'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(src.split(',')[1], 'base64')); console.log('wrote ' + path.relative(ROOT, f)); }
    if (errors.length) { console.log('page errors: ' + errors.slice(0, 10).join(' | ')); process.exitCode = 1; }
    els.length = 0;
  }
  for (const el of els) {
    const E = DATA.find(e => e.id === el); if (!E) throw new Error('no such element: ' + el);
    if (!M.mounts.includes(el)) { console.log(car + ' has no mount for ' + el + ' (mounts: ' + M.mounts.join(', ') + ')'); continue; }
    const all = E.kategorije.flatMap(k => k.moznosti).map((m, i) => 'n' in m ? m : { ...m, n: i + 1 }), of = (n) => all.find(m => m.n === (E.stari ? E.stari[n - 1] : n)), T = TOP[el] || (GHOST[el] ? { view: el, ns: [4, 9, 16] } : { view: REAR.includes(el) ? 'car34r' : 'car34f', ns: [4, 9, 16] }), wide = T.view === 'chase' ? 'kamera za avtom' : GHOST[T.view] ? 'skozi karoserijo' : T.view === 'platisca' ? 'kolo' : 'cel avto';
    const top = [{ src: await shot(el, null), name: 'SERIJSKO' + (car === 'kolibri' && E.serijsko && E.serijsko.ime ? ' · ' + E.serijsko.ime : '') }];   // (the list's stock name is KOLIBRI's)
    if (!compact) for (const n of T.ns.map(n => of(n).n)) top.push({ src: await shot(T.view, { [el]: n }), name: n + '. ' + of(n).ime + ' · ' + wide });
    else if (T.view !== el) top.push({ src: await shot(T.view, { [el]: T.ns[2] }), name: T.ns[2] + '. ' + wide });   // (--compact: one wider view)
    const opts = [];
    for (const n of NS.length ? NS : all.map(m => m.n).filter(Boolean)) {
      const built = await page.evaluate(({ car, el, n }) => Render.kitInfo(car, { [el]: n }).deli, { car, el, n });
      if (built !== el + n) console.log(el + ' ' + n + ': not built (' + built + ')');
      const m = of(n); opts.push({ src: await shot(el, { [el]: n }), name: n + '. ' + m.ime, price: m.cena_eur.toLocaleString('de-DE') + ' €', stat: m.kaj_nudi });
    }
    sections.push({ title: E.element.toUpperCase(), id: el, top, opts, cats: NS.length ? null : E.kategorije.map(k => k.ime), pages: Math.ceil(opts.length / 4) });
    console.log(el + ': done');
  }
  if (!sections.length && !four) throw new Error('nothing to draw');
  if (!four) {
  const head = title || car.toUpperCase() + ' · ' + sections.map(s => s.title.toLowerCase()).join(', ');
  // --compact: every element in two rows of nine small pictures (the stock part and a wider view framed, then its 16 options), the
  // questions (--ask "…|…") at the end: one plate for a whole sklop
  const data = compact ? await page.evaluate(async ({ sections, head, ask }) => {
    const N = 9, W = 1600, tw = Math.floor(W / N), th = Math.round(tw * 0.59), HEAD = 70, ST = 34, secH = ST + 2 * (th + 4) + 10, QH = ask.length ? 46 + ask.length * 30 : 0;
    const c = document.createElement('canvas'); c.width = W; c.height = HEAD + sections.length * secH + QH; const x = c.getContext('2d');
    x.fillStyle = '#0d1117'; x.fillRect(0, 0, W, c.height);
    for (let i = 0; i < W; i += 40) { x.fillStyle = (i / 40) % 2 ? '#e8e8e4' : '#d23a2f'; x.fillRect(i, 0, 40, 8); }
    x.fillStyle = '#ffd34d'; x.font = 'bold 28px sans-serif'; x.fillText(head, 14, 42);
    x.fillStyle = '#9fb3c8'; x.font = '15px sans-serif'; x.fillText('Iz prave igre (car.deli) · Visoki detajli · rumen okvir: serijsko, moder: širši pogled · 1–16 od najcenejše do najdražje', 14, 62);
    const img = (src) => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.src = src; });
    let y = HEAD;
    for (let si = 0; si < sections.length; si++) { const S = sections[si], tiles = S.top.concat(S.opts);
      x.fillStyle = '#1b2533'; x.fillRect(0, y, W, ST - 6); x.fillStyle = '#ffd34d'; x.font = 'bold 19px sans-serif'; x.fillText((si + 1) + ' · ' + S.title, 10, y + 21);
      x.fillStyle = '#9fb3c8'; x.font = '13px sans-serif'; x.textAlign = 'right'; x.fillText(S.id, W - 10, y + 20); x.textAlign = 'left';
      for (let k = 0; k < tiles.length && k < 2 * N; k++) { const t = tiles[k], cx = (k % N) * tw, cy = y + ST + Math.floor(k / N) * (th + 4);
        x.drawImage(await img(t.src), cx + 1, cy, tw - 2, th);
        const g = x.createLinearGradient(0, cy, 0, cy + 30); g.addColorStop(0, 'rgba(8,12,18,0.92)'); g.addColorStop(1, 'rgba(8,12,18,0)'); x.fillStyle = g; x.fillRect(cx + 1, cy, tw - 2, 30);
        x.fillStyle = '#fff'; x.font = 'bold 12px sans-serif'; x.fillText(t.name.length > 26 ? t.name.slice(0, 25) + '…' : t.name, cx + 5, cy + 14);
        if (k < S.top.length) { x.strokeStyle = k ? '#7fb2ff' : '#ffd34d'; x.lineWidth = 2; x.strokeRect(cx + 2, cy + 1, tw - 4, th - 2); } }
      y += secH; }
    if (ask.length) { x.fillStyle = '#2a2140'; x.fillRect(0, y, W, QH); x.fillStyle = '#ffd34d'; x.font = 'bold 22px sans-serif'; x.fillText('VPRAŠANJA', 12, y + 30);
      x.fillStyle = '#fff'; x.font = '17px sans-serif'; ask.forEach((q, i) => x.fillText(q, 14, y + 58 + i * 30)); }
    return c.toDataURL('image/jpeg', 0.88);
  }, { sections, head: title || car.toUpperCase() + ' · ' + sections.length + ' elementov', ask }) : await page.evaluate(async ({ sections, TW, TH, head }) => {
    const W = 4 * TW, HEAD = 78, ST = 46, RH = 30, GAP = 8, secH = (S) => ST + TH + GAP + S.pages * (RH + TH + 4) + 18, H = HEAD + sections.reduce((a, S) => a + secH(S), 0);
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = '#0d1117'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < W; i += 40) { x.fillStyle = (i / 40) % 2 ? '#e8e8e4' : '#d23a2f'; x.fillRect(i, 0, 40, 8); }
    x.fillStyle = '#ffd34d'; x.font = 'bold 30px sans-serif'; x.fillText(head, 16, 44);
    x.fillStyle = '#9fb3c8'; x.font = '16px sans-serif'; x.fillText('Iz prave igre (js/deli.js, car.deli) · Visoki detajli · ' + (sections[0].cats ? '16 možnosti: 4 strani × 4, od najcenejše do najdražje' : 'izbor možnosti (od najcenejše do najdražje)'), 16, 68);
    const img = (src) => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.src = src; });
    const tile = async (t, cx, cy) => {
      x.drawImage(await img(t.src), cx + 2, cy, TW - 4, TH);
      const g = x.createLinearGradient(0, cy, 0, cy + 58); g.addColorStop(0, 'rgba(8,12,18,0.9)'); g.addColorStop(0.62, 'rgba(8,12,18,0.72)'); g.addColorStop(1, 'rgba(8,12,18,0)');
      x.fillStyle = g; x.fillRect(cx + 2, cy, TW - 4, 58);
      x.fillStyle = '#ffffff'; x.font = 'bold 16px sans-serif'; x.fillText(t.name, cx + 10, cy + 19);
      if (t.price) { x.fillStyle = '#ffd34d'; x.textAlign = 'right'; x.fillText(t.price, cx + TW - 10, cy + 19); x.textAlign = 'left'; }
      if (t.stat) { x.fillStyle = '#e8f1fa'; x.font = '14px sans-serif'; x.fillText(t.stat, cx + 10, cy + 38); }
    };
    let y = HEAD;
    for (let si = 0; si < sections.length; si++) {
      const S = sections[si];
      x.fillStyle = '#1b2533'; x.fillRect(0, y, W, ST - 8);
      x.fillStyle = '#ffd34d'; x.font = 'bold 24px sans-serif'; x.fillText((si + 1) + ' · ' + S.title, 14, y + 28);
      x.fillStyle = '#9fb3c8'; x.font = '15px sans-serif'; x.textAlign = 'right'; x.fillText('element »' + S.id + '«', W - 14, y + 26); x.textAlign = 'left';
      let yy = y + ST;
      for (let i = 0; i < 4; i++) await tile(S.top[i], i * TW, yy);
      x.strokeStyle = '#ffd34d'; x.lineWidth = 3; x.strokeRect(3, yy + 1, TW - 6, TH - 2);   // (the stock part framed)
      yy += TH + GAP;
      for (let r = 0; r < S.pages; r++) {
        x.fillStyle = '#7fb2ff'; x.font = 'bold 18px sans-serif'; x.fillText(S.cats ? (r + 1) + '. stran · ' + S.cats[r] : 'izbor možnosti', 12, yy + 22);
        yy += RH;
        for (let k = 0; k < 4 && S.opts[r * 4 + k]; k++) await tile(S.opts[r * 4 + k], k * TW, yy);
        yy += TH + 4;
      }
      y += secH(S);
    }
    return c.toDataURL('image/jpeg', 0.88);
  }, { sections, TW, TH, head });
  const out = path.join(ROOT, 'test-results', 'deli', car + '-' + (compact ? 'plosca-' + sections.length : sections.map(s => s.id).join('-')) + '.jpg');
  fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, Buffer.from(data.split(',')[1], 'base64'));
  console.log('wrote ' + path.relative(ROOT, out)); }
  if (errors.length) { console.log('page errors:'); for (const e of errors.slice(0, 10)) console.log('  ' + e); process.exitCode = 1; }
} finally {
  await browser.close(); await srv.close();
}
