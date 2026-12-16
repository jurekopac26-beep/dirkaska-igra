import fs from 'node:fs';
const D = '/tmp/claude-0/s/567718325203/scratchpad/or/';
const ac = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0L-2-46 2-46 3 0z" fill="#3b2a1c"/><path d="M-2-40L-26-58M2-40L24-60" stroke="#3b2a1c" stroke-width="3"/><path d="M-62-58q8-16 34-14 10-12 30-8 22-8 34 8 20 2 24 14z" fill="${f}"/></g>`;
const bao = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 0q4-30-2-62h28q-6 32-2 62z" fill="#6a4a38"/><path d="M-8-60l-22-22M-2-62l-6-30M6-62l10-28M12-60l24-18" stroke="#6a4a38" stroke-width="5" stroke-linecap="round"/><g fill="#5f7d33"><circle cx="-32" cy="-86" r="10"/><circle cx="-9" cy="-96" r="11"/><circle cx="17" cy="-94" r="11"/><circle cx="38" cy="-82" r="10"/></g></g>`;
const wrap = (b) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 300" preserveAspectRatio="xMidYMid slice">${b}</svg>`);
const BG = {
  // D: savanna by day, a flat-topped plateau far away, red earth in front
  d: wrap(`<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fc1e8"/><stop offset="1" stop-color="#f3e2b4"/></linearGradient></defs><rect width="720" height="300" fill="url(#s)"/><path d="M0 150l60-8 40-34h150l36 30 80 6 50-40h120l44 38 140 10v60H0z" fill="#b59a86"/><path d="M0 168q180-22 360-8t360-10v150H0z" fill="#d8b866"/><path d="M0 190q200-18 400-4t320-8v122H0z" fill="#c9a24f"/>${ac(110, 190, .9, '#55702c')}${ac(560, 182, .7, '#5f7d33')}${ac(360, 176, .45, '#6a8a3a')}${ac(660, 196, 1.05, '#4c6627')}<path d="M0 222q240-16 720 0v78H0z" fill="#b5522b"/><path d="M0 246q300-14 720 2v52H0z" fill="#9c4322"/>`),
  // E: sunset, acacias as silhouettes
  e: wrap(`<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b2a5e"/><stop offset=".45" stop-color="#e8663a"/><stop offset=".75" stop-color="#ffc24a"/></linearGradient></defs><rect width="720" height="300" fill="url(#s)"/><circle cx="470" cy="168" r="58" fill="#fff0b0"/><path d="M0 176l120-10 60-22h90l50 24 400 4v40H0z" fill="#7a3a3a"/><path d="M0 190q360-14 720 0v110H0z" fill="#3d1d22"/>${ac(130, 196, 1.15, '#24121a')}${ac(610, 194, .95, '#24121a')}${ac(330, 190, .5, '#2c151c')}<path d="M0 226q300-12 720 2v72H0z" fill="#8a3520"/><path d="M0 250q300-12 720 2v48H0z" fill="#6e2917"/>`),
  // F: red earth and dunes, baobabs, hills
  f: wrap(`<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4aa3dc"/><stop offset="1" stop-color="#cfe8f0"/></linearGradient></defs><rect width="720" height="300" fill="url(#s)"/><path d="M0 140l90-50 70 40 80-66 110 80 90-44 120 52 160-30v118H0z" fill="#8c6f8a"/><path d="M0 170q120-40 250-6t230-16 240 4v148H0z" fill="#e08a3c"/><path d="M0 196q160-30 330-4t390-12v120H0z" fill="#cf6a2c"/>${bao(120, 214, .95)}${bao(610, 206, .75)}${ac(390, 192, .5, '#6a8a3a')}<path d="M0 228q260-18 720 0v72H0z" fill="#b5522b"/><path d="M0 252q300-12 720 2v46H0z" fill="#9c4322"/>`),
};
const CARS = ['pico-2', 'kaze-3', 'strega-0', 'vortex-5'];
const LAY = { d: { h: 0, p: [[20, 30], [40, 30], [60, 30], [80, 30]] }, e: { h: 236, p: [[30, 112], [70, 112], [38, 34], [78, 34]] }, f: { h: 204, p: [[21, 96], [40, 74], [60, 52], [79, 30]] } };
const list = (bg, cars, lay) => { const root = document.getElementById('menu-host').shadowRoot, ol = root.querySelector('.atl-list ol'); const li = ol.children[4]; ol.prepend(li);
  li.querySelector('.ad-bt b').textContent = 'Mini African Cup'; li.querySelector('.ad-im').style.backgroundImage = 'url("' + bg + '")';
  if (lay.h) li.style.height = lay.h + 'px';
  const km = li.querySelector('.ad-km'); km.style.cssText = 'top:9px;left:' + (8 + 36 * 3 - 20 + 10) + 'px;white-space:nowrap' + (innerWidth > innerHeight ? ';font-size:11px;padding:2px 6px;top:12px;left:120px' : '');
  cars.forEach((c, i) => { const el = document.createElement('i'); el.className = 'ad-cr'; el.style.cssText = 'background-image:url(assets/cars/img/' + c + '.webp);left:' + lay.p[i][0] + '%;bottom:' + lay.p[i][1] + 'px;z-index:' + (lay.p[i][1] < 40 ? 2 : 1); li.insertBefore(el, li.querySelector('.ad-bt')); });
  if (innerWidth > innerHeight) km.textContent = '16.5 km · 4'; li.querySelector('.ad-bt').style.zIndex = 3; ol.scrollTop = 0; root.querySelector('.atl-list').scrollTop = 0; };
const cupv = async (bg, cars) => { const root = document.getElementById('menu-host').shadowRoot; const b = root.querySelector('[data-cup="s3-cesta-3"]'); b.click(); await new Promise(r => setTimeout(r, 300));
  const R = [["Chapman's Peak", 'South Africa', 'south-africa', '4.7 km', 'CH'], ['Luanda', 'Angola', 'angola', '4.3 km', ''], ['Kanaba', 'Uganda', 'uganda', '5.0 km', ''], ['Isalo', 'Madagascar', 'madagascar', '2.5 km', '']];
  root.querySelector('.atl-list header b').textContent = 'Mini African Cup'; root.querySelector('.atl-list header small').textContent = '4 races · 16.5 km';
  const h = root.querySelector('.ad-hero'); h.style.backgroundImage = 'url("' + bg + '")'; h.querySelector('b').textContent = 'Mini African Cup'; h.querySelectorAll('small,span').forEach(x => { if (/Stage 3/.test(x.textContent) && !x.children.length) x.textContent = x.textContent.replace('Stage 3', 'Stage 4'); });
  const ol = root.querySelector('.ad-races'), ls = [...ol.children]; ls.slice(4).forEach(x => x.remove());
  R.forEach((r, i) => { const li = ls[i]; li.querySelector('b').textContent = (i + 1) + '. ' + r[0]; li.querySelector('small').textContent = r[1]; li.querySelector('span').textContent = r[3]; li.querySelector('.ad-f').style.backgroundImage = 'url(assets/flags/' + r[2] + '.svg)'; li.querySelector('.ad-th').style.backgroundImage = i === 0 ? 'url("' + window.__chap + '")' : 'url("' + bg + '")'; });
  const ids = cars.map(c => c.split('-')[0]); const fg = [...root.querySelectorAll('.ad-cars figure')]; let n = 0; fg.forEach(f => { const m = (f.querySelector('.ad-cr').style.backgroundImage || '').match(/img\/(\w+)-/); if (m && ids.includes(m[1])) n++; else f.remove(); });
  root.querySelector('.ad-cup h4').textContent = 'Cars for this cup: ' + n; window.__dump = 'cup cars ' + n; };
const a = fs.readFileSync(D + 'a.js', 'utf8'), chap = 'data:image/jpeg;base64,' + fs.readFileSync(D + 'chapman.jpg').toString('base64');
for (const v of ['d', 'e', 'f']) {
  fs.writeFileSync(D + v + '.js', a + ';(' + list + ')(' + JSON.stringify(BG[v]) + ',' + JSON.stringify(CARS) + ',' + JSON.stringify(LAY[v]) + ')');
  fs.writeFileSync(D + v + '-cup.js', 'window.__chap=' + JSON.stringify(chap) + ';(' + cupv + ')(' + JSON.stringify(BG[v]) + ',' + JSON.stringify(CARS) + ')');
}
