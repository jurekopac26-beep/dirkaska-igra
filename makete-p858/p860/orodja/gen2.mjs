import fs from 'node:fs';
const S = process.cwd(), meta = JSON.parse(fs.readFileSync('cars2/cars.json', 'utf8')), C = {};
for (const k of ['zrcalni-w','cisterna-b','titan-y','kamen-o','tur-w','medved-o','gozdar-r','truck-b','hrosc-g','pescenjak-y','muscle-r','jastreb-b','gad-y','blisk-w','pico-b','p206-o','kolibri-g','miska-y']) C[k] = { ...meta[k], src: 'data:image/png;base64,' + fs.readFileSync('cars2/' + k + '.png').toString('base64') };
const head = `(() => {\n  const V = window.__V, CARS = window.__CARS;\n  const root = document.getElementById('menu-host').shadowRoot, list = root.querySelector('.atl-list.ad'), ol = list.querySelector('ol');\n  const P = innerWidth < innerHeight;\n`;
const core = head + fs.readFileSync('_help.js', 'utf8') + '  const BIO = {\n' + fs.readFileSync('_bio.js', 'utf8').replace(/,?\s*$/, '\n') + '  };\n' + fs.readFileSync('pokal-core.js', 'utf8');
fs.writeFileSync('pokal.js', '// P860 – maketa kartic pokalov razredov (samo slika; vbrizgano v odprto okno kariere).\n// window.__V = 1|2|3; window.__CARS = { id: {src,w,h,pxm} } – izrezi obstoječih modelov v skupnem merilu.\n' + core);
const jobs = []; fs.mkdirSync('out2', { recursive: true });
for (const v of ['1', '2', '3']) { fs.writeFileSync(`_p${v}.js`, `window.__V='${v}';window.__CARS=${JSON.stringify(C)};\n` + core);
  for (const [w, h, n] of [[390, 845, 'pokoncno'], [844, 390, 'lezece']]) { jobs.push({ w, h, cap: 'openroads', js: `${S}/_p${v}.js`, out: `${S}/out2/pokal-${v}-${n}.png` }); if (w < h) jobs.push({ w, h, cap: 'openroads', js: `${S}/_p${v}.js`, scroll: 9999, out: `${S}/out2/pokal-${v}-${n}-2.png` }); } }
fs.writeFileSync('jobs2.json', JSON.stringify(process.argv[2] ? jobs.filter(j => j.out.includes(process.argv[2])) : jobs));
