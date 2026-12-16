import fs from 'node:fs';
const use = ['pico-b','pico-y','pico-r','pico-g','p206-o','p206-b','kolibri-g','rally-r','rally-y','rally-b','kaze-r','kaze-y','vortex-b','vortex-o','strega-y','strega-r','muscle-r','muscle-o','lev-y','vidra-o','medved-o'];
const C = {}; for (const k of use) C[k] = 'data:image/png;base64,' + fs.readFileSync('cars/' + k + '.png').toString('base64');
const core = fs.readFileSync('maketa.js', 'utf8'); const jobs = [];
for (const v of ['a', 'b', 'c']) { fs.writeFileSync(`_${v}.js`, `window.__V='${v}';window.__CARS=${JSON.stringify(C)};\n` + core);
  for (const [w, h, n] of [[390, 845, 'pokoncno'], [844, 390, 'lezece']]) { jobs.push({ w, h, cap: 'openroads', js: process.cwd() + `/_${v}.js`, out: process.cwd() + `/out/open-roads-${v}-${n}.png` }); jobs.push({ w, h, cap: 'openroads', js: process.cwd() + `/_${v}.js`, scroll: { a: w < h ? 418 : 336, b: w < h ? 330 : 332, c: w < h ? 440 : 300 }[v], out: process.cwd() + `/out/open-roads-${v}-${n}-2.png` }); } }
fs.mkdirSync('out', { recursive: true }); fs.writeFileSync('jobs.json', JSON.stringify(process.argv[2] ? jobs.filter(j => j.out.includes(process.argv[2])) : jobs));
