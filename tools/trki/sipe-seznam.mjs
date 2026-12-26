// Seznami šip vozil brez lastnega popisa (#2098 K212, K213; pravilo uporabnika: »ob prvem večjem trku poči vsaj ena šipa, ob vsakem
// naslednjem še ena; vse šipe so razbite, preden je vozilo uničeno«, js/core.js PANE). Orodje izmeri steklo na karoseriji vsakega vozila
// tako, kot ga reže izrisovalnik (js/render.js findGlass, xtPanes: vetrobran W, zadnje steklo R, steklo v prednjih vratih DL/DR, v zadnjih
// vratih EL/ER, steklo za vrati QL/QR), in iz težišč šip sestavi seznam `sipe` (lx: težišče šipe / polovica dolžine, lz: 0 sredina, -1
// levo, 1 desno; leva stran zrcalo desne). Predloge po karoseriji (docs/sipe-skupine.md): P8, P6, P6E, P4, P1 (komplet), S4 (stara
// karoserija brez kompleta: štiri skupine stekla), P0 (brez stekla: brez seznama).
//   node tools/trki/sipe-seznam.mjs --meri            izmeri vsa vozila -> test-results/sipe-meritve.json
//   node tools/trki/sipe-seznam.mjs --tabela          (po --meri) v docs/sipe-tabela.md na novo zapiše razdelek »Vsa vozila«: seznam vsakega vozila,
//                                                     kot velja v igri (Core.panesOf), in največji odmik lx od izmerjenega stekla
//   node tools/trki/sipe-seznam.mjs --skupine         (po --meri) zapiše docs/sipe-skupine.md: vozila brez seznama v štirih skupinah
//   node tools/trki/sipe-seznam.mjs --pisi 1,2        (po --meri) vozilom skupin 1 in 2 iz docs/sipe-skupine.md zapiše `sipe` v datoteko
//                                                     vozila (js/cars/<id>.js, js/promet/<id>.js; enajst vgrajenih: izpis za js/core.js SIPE11)
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const REPO = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..', '..');
const MER = path.join(REPO, 'test-results', 'sipe-meritve.json'), DOC = path.join(REPO, 'docs', 'sipe-skupine.md');
const args = process.argv.slice(2), has = (k) => args.includes(k), val = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const ORDER = ['W', 'R', 'DL', 'DR', 'QL', 'QR', 'EL', 'ER'], G = { W: 0, R: 1 };
const fileOf = (q) => q.core ? 'js/core.js' : (q.promet ? 'js/promet/' : 'js/cars/') + q.id + '.js';
const r2 = (x) => Math.round(x * 100) / 100;

// the list of one measured vehicle: { tpl, list }
function listOf(q) {
  const T = q.T, hl = q.len / 2, keys = ORDER.filter(k => T[k]);
  if (!keys.length) return { tpl: 'P0', list: null };
  const lx = (k) => Math.max(-1, Math.min(1, r2(T[k].x / hl))), pair = (a) => r2(((T[a + 'L'] ? lx(a + 'L') : lx(a + 'R')) + (T[a + 'R'] ? lx(a + 'R') : lx(a + 'L'))) / 2);
  if (!q.kit) {   // (an old body: the four groups of its glass, each one pane; the renderer breaks a group whole)
    const sx = r2((['DL', 'QL', 'EL', 'DR', 'QR', 'ER'].filter(k => T[k]).reduce((s, k) => s + T[k].x * T[k].a, 0) / (['DL', 'QL', 'EL', 'DR', 'QR', 'ER'].filter(k => T[k]).reduce((s, k) => s + T[k].a, 0) || 1)) / hl);
    const L = []; if (T.W) L.push({ id: 'W', g: 0, lx: lx('W'), lz: 0 }); if (T.R) L.push({ id: 'R', g: 1, lx: lx('R'), lz: 0 });
    if (keys.some(k => k[1] === 'L')) L.push({ id: 'L', g: 2, lx: sx, lz: -1 }); if (keys.some(k => k[1] === 'R' && k !== 'R')) L.push({ id: 'D', g: 3, lx: sx, lz: 1 });
    return { tpl: 'S' + L.length, list: L };
  }
  const L = [];
  for (const k of keys) L.push(k === 'W' || k === 'R' ? { id: k, g: G[k], lx: lx(k), lz: 0, k } : { id: k, g: k[1] === 'L' ? 2 : 3, lx: pair(k[0]), lz: k[1] === 'L' ? -1 : 1, k });
  const e = keys.includes('EL') || keys.includes('ER'), qq = keys.includes('QL') || keys.includes('QR');
  return { tpl: 'P' + L.length + (e && !qq ? 'E' : ''), list: L };
}
const src = (L) => '[' + L.map(q => `{ id: '${q.id}', g: ${q.g}, lx: ${q.lx}, lz: ${q.lz}${q.k ? `, k: '${q.k}'` : ''} }`).join(', ') + ']';
const NOTE = { P8: 'vetrobran, zadnje steklo, stekla v prednjih in zadnjih vratih, okni za vrati', P6: 'vetrobran, zadnje steklo, stekli v vratih, okni za vrati', P6E: 'vetrobran, zadnje steklo, stekla v prednjih in zadnjih vratih',
  P4: 'vetrobran, zadnje steklo, stekli v vratih; za vrati ni stekla', P1: 'samo vetrobran; drugega stekla karoserija nima' };

if (has('--meri')) {
  const { serve, launch, openGame } = await import('../../tests/browser/lib.mjs');
  const srv = await serve(), browser = await launch();
  try {
    const { page } = await openGame(browser, srv.base + '/index.html', { quality: 'high' }, { width: 640, height: 360 }, { seed: 7 });
    await page.evaluate(async (files) => { for (const f of files) await new Promise(ok => { const sc = document.createElement('script'); sc.src = 'js/promet/' + f; sc.async = false; sc.onload = sc.onerror = ok; document.head.appendChild(sc); }); Core.prometAdd(); if (Render.prometBodies) Render.prometBodies(); },
      fs.readdirSync(path.join(REPO, 'js', 'promet')).filter(f => f.endsWith('.js')));
    const res = await page.evaluate(() => {
      const ALL = Core.MODELS.concat(Core.PROMET || []), out = [];
      for (const M of ALL) {
        const v = Render.garageCar(M, 0xc0392b), geo = v.body.geometry, U = geo.userData || {}, p = geo.attributes.position.array, c = geo.attributes.color && geo.attributes.color.array, T = {};
        // (as findGlass and xtPanes of js/render.js)
        const isGlass = (i) => (Math.abs(c[i] - 0.1) < 0.02 && Math.abs(c[i + 1] - 0.13) < 0.02 && Math.abs(c[i + 2] - 0.19) < 0.02) || (Math.abs(c[i] - 0.04) < 0.02 && Math.abs(c[i + 1] - 0.05) < 0.02 && Math.abs(c[i + 2] - 0.08) < 0.02);
        const R2 = Core.panesOf(M).some(q => q.k === 'RL' || q.k === 'RR'), blue = { rally: 1, lm: 1 }[M.body];
        const inR = (nm, t) => { const R = U.ranges && U.ranges[nm]; return !!R && t * 3 >= R.o[0] && t * 3 < R.o[1]; };
        if (c) for (let t = 0; t < p.length / 9; t++) { const o = t * 9; if (!isGlass(o) || !isGlass(o + 3) || !isGlass(o + 6)) continue; if (!v.kit && c[o + 2] - c[o] < 0.025) continue;   // (stara karoserija: skoraj siva temna obroba ni steklo, GLASS_TRIM)
          const ax = p[o + 3] - p[o], ay = p[o + 4] - p[o + 1], az = p[o + 5] - p[o + 2], bx = p[o + 6] - p[o], by = p[o + 7] - p[o + 1], bz = p[o + 8] - p[o + 2];
          const nx = ay * bz - az * by, nz = ax * by - ay * bx, cx = (p[o] + p[o + 3] + p[o + 6]) / 3, l = Math.hypot(nx, az * bx - ax * bz, nz) || 1, ux = nx / l, uz = nz / l, ar = l / 2;
          const k = Math.abs(uz) > 0.45 ? (uz < 0 ? 2 : 3) : (Math.abs(ux) > 0.3 ? (ux > 0 ? 0 : 1) : (cx > 0 ? 0 : 1));
          const key = k === 0 ? 'W' : k === 1 ? (R2 ? (p[o + 2] + p[o + 5] + p[o + 8] < 0 ? 'RL' : 'RR') : 'R') : (inR(k === 2 ? 'doorL' : 'doorR', t) ? 'D' : inR(k === 2 ? 'door2L' : 'door2R', t) ? 'E' : 'Q') + (k === 2 ? 'L' : 'R');
          const P = T[key] || (T[key] = { n: 0, a: 0, x: 0 }); P.n++; P.a += ar; P.x += cx * ar; }
        for (const k in T) { T[k].x = +(T[k].x / T[k].a).toFixed(3); T[k].a = +T[k].a.toFixed(3); }
        out.push({ id: M.id, name: M.name, promet: Core.MODELS.indexOf(M) < 0, core: !M.def, body: M.body, kit: !!v.kit, len: M.len, T, own: !!M.panes, panes: Core.panesOf(M) });
        try { Render.garageFree(v); } catch (e) { }
      }
      return out;
    });
    fs.mkdirSync(path.dirname(MER), { recursive: true }); fs.writeFileSync(MER, JSON.stringify(res));
    console.log(`izmerjenih ${res.length} vozil, brez lastnega seznama ${res.filter(q => !q.own).length} -> ${path.relative(REPO, MER)}`);
  } finally { await browser.close(); if (srv.close) srv.close(); }
}

const meritve = () => JSON.parse(fs.readFileSync(MER, 'utf8'));
if (has('--skupine')) {
  const N = meritve().filter(q => !q.own), per = Math.ceil(N.length / 4), cnt = {};
  let s = `# Šipe: vozila brez lastnega seznama, štiri skupine (K212, K213)\n\nVozila, ki so na izhodišču \`osvezi/sipe-2412\` uporabljala privzeti seznam štirih skupin (\`js/core.js\` PANES0): ${N.length} (${N.filter(q => !q.promet).length} avtov, ${N.filter(q => q.promet).length} prometnih). Vrstni red: \`Core.MODELS\`, nato \`Core.PROMET\`. Skupini 1 in 2: K212; skupini 3 in 4: K213.\n\n`;
  s += 'Predloge (šipe po karoseriji, kot jih reže izrisovalnik; `node tools/trki/sipe-seznam.mjs`):\n\n| Predloga | Šipe |\n|---|---|\n| P8 | W R DL DR QL QR EL ER |\n| P6 | W R DL DR QL QR |\n| P6E | W R DL DR EL ER |\n| P4 | W R DL DR |\n| P1 | W |\n| S4 | W R L D (stara karoserija brez kompleta: skupina stekla = ena šipa) |\n| P0 | brez stekla: ostane privzeti seznam |\n\n';
  for (let g = 0; g < 4; g++) { const L = N.slice(g * per, (g + 1) * per);
    s += `## Skupina ${g + 1} (${L.length} vozil, ${g < 2 ? 'K212' : 'K213'})\n\n| Vozilo | Datoteka | Predloga | lx šip |\n|---|---|---|---|\n`;
    for (const q of L) { const o = listOf(q); cnt[o.tpl] = (cnt[o.tpl] || 0) + 1; s += `| ${q.id} | \`${fileOf(q)}\` | ${o.tpl} | ${o.list ? o.list.filter(p => p.lz <= 0).map(p => p.id + ' ' + p.lx).join(', ') : 'brez stekla'} |\n`; }
    s += '\n'; }
  s += 'Po predlogah: ' + Object.keys(cnt).sort().map(k => `${k} ${cnt[k]}`).join(', ') + '.\n';
  fs.writeFileSync(DOC, s); console.log('zapisano ' + path.relative(REPO, DOC), JSON.stringify(cnt));
}
if (has('--tabela')) {
  const F = path.join(REPO, 'docs', 'sipe-tabela.md'), H = '## Vsa vozila (merjeno)', old = fs.existsSync(F) ? fs.readFileSync(F, 'utf8').split(H)[0].trimEnd() : '# Šipe po vozilih', M = meritve();
  // the measured glass of a pane: its own key's; an old body's by its group (W, R, the left Q, the right Q); a mirror's or a glass roof's: not measured here
  const of = (q, p) => q.id === 'formula' || p.k === 'S' ? null : q.T[p.k || (q.kit ? '' : ['W', 'R', 'QL', 'QR'][p.g])];
  let s = old + '\n\n' + H + `\n\nVozil: ${M.length}, šip: ${M.reduce((a, q) => a + q.panes.length, 0)}. Mesto: lx (delež polovice dolžine, 1 nos, -1 rep). Odmik: največja razlika med lx in težiščem stekla (prazno: do 0,04; »–«: ta šipa v meritvi nima svojega stekla). Orodje: \`node tools/trki/sipe-seznam.mjs --meri\`, nato \`--tabela\`.\n\n| Vozilo | Ime | Šip | Šipe in mesta | Odmik |\n|---|---|---|---|---|\n`;
  for (const q of M) { let w = null; const no = []; for (const p of q.panes) { const m = of(q, p); if (!m) { no.push(p.id); continue; } const d = Math.abs(m.x / (q.len / 2) - p.lx); if (d > 0.04 && (!w || d > w.d)) w = { d, id: p.id }; }
    s += `| ${q.id} | ${q.name} | ${q.panes.length} | ${q.panes.length ? q.panes.map(p => p.id + ' ' + p.lx).join(', ') : 'brez stekla'} | ${[w ? w.id + ' ' + w.d.toFixed(2) : '', no.length ? no.join(' ') + ' –' : ''].filter(Boolean).join('; ')} |\n`; }
  fs.writeFileSync(F, s); console.log('zapisano ' + path.relative(REPO, F));
}
if (has('--pisi')) {
  const want = val('--pisi').split(',').map(Number), M = new Map(meritve().map(q => [q.id, q])), doc = fs.readFileSync(DOC, 'utf8').split(/^## Skupina /m).slice(1);
  let n = 0; const core = [], skip = [];
  for (const sec of doc) { if (want.indexOf(parseInt(sec)) < 0) continue;
    for (const m of sec.matchAll(/^\| ([a-z0-9]+) \| `/mg)) { const q = M.get(m[1]), o = listOf(q);
      if (!o.list) { skip.push(q.id + ' (brez stekla)'); continue; }
      if (q.core) { core.push(`    ${q.id}: ${src(o.list)},`); continue; }
      const f = path.join(REPO, fileOf(q)); let t = fs.readFileSync(f, 'utf8');
      if (/^\s*sipe:/m.test(t)) { skip.push(q.id + ' (že ima seznam)'); continue; }
      const a = t.match(/^( +)price: [^\n]*\n/mg); if (!a || a.length !== 1) { skip.push(q.id + ' (ni vrstice price)'); continue; }
      const ind = /^ +/.exec(a[0])[0];
      t = t.replace(a[0], a[0] + `${ind}sipe: ${src(o.list)},   // (šipe, core.js PANE, predloga ${o.tpl}: ${NOTE[o.tpl]})\n`);
      fs.writeFileSync(f, t); n++; } }
  console.log(`zapisanih ${n} datotek; izpuščeno: ${skip.join(', ') || 'nič'}`); if (core.length) console.log('js/core.js SIPE11:\n' + core.join('\n'));
}
