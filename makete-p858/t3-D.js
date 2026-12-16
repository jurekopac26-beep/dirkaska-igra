window.__V='D';
(() => {
const V = window.__V || 'A';
const root = document.getElementById('menu-host').shadowRoot;
const T = {}; (Core.TRACKS || []).forEach(t => T[t.id] = t);
const all = {}; window.__game.kariera().atlas.stopnje.forEach(s => s.dogodki.forEach(e => all[e.id] = e));
const flagOf = (id) => { const t = T[id] || {}, n = (t.en && t.en.name) || '', c = n.split(',').pop().trim(); return 'assets/flags/' + c.toLowerCase().replace(/\s+/g, '-') + '.svg'; };
const lenOf = (id) => { const t = T[id] || {}, m = /(\d+(?:\.\d+)?) km/.exec((t.en && t.en.desc) || ''); return m ? +m[1] : 0; };
const CARCAT = { mali: 'pico-2', dirkalni: 'formula-1', sportni: 'kaze-3', super: 'strega-0', reli: 'rally-4' };
const CATEN = { mali: 'Small car', dirkalni: 'Racing car', sportni: 'Sports car', super: 'Supercar', reli: 'Rally car' };
const car = (e) => 'assets/cars/img/' + (e.cat ? (CARCAT[e.cat] || 'pico-2') : 'pico-0') + '.webp';
const carN = (e) => e.cat ? (CATEN[e.cat] || e.cat) : 'Your car';
const c1 = (x, y, f, o) => '<g transform="translate(' + x + ' ' + y + ')" opacity="' + (o || 1) + '"><rect x="0" y="0" width="9" height="18" rx="3.4" fill="' + f + '"/><rect x="1.6" y="4.2" width="5.8" height="3.6" rx="1.2" fill="#0d1a30" opacity=".75"/><rect x="1.8" y="12.2" width="5.4" height="2.6" rx="1" fill="#0d1a30" opacity=".6"/></g>';
const KI = {
  dvoboj: '<svg viewBox="0 0 30 26">' + c1(4, 2, '#ffd23c') + c1(17, 6, '#ff5a4a') + '</svg>',
  dirka: '<svg viewBox="0 0 30 26"><g transform="scale(.62) translate(4 0)">' + c1(2, 0, '#ffd23c') + c1(16, 4, '#ff5a4a') + c1(30, 0, '#5ac8ff') + c1(2, 22, '#7be08a', .85) + c1(16, 26, '#e9eef7', .85) + c1(30, 22, '#ff9a3c', .85) + '</g></svg>',
  kronometer: '<svg viewBox="0 0 30 26">' + c1(3, 4, '#ffd23c') + '<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><circle cx="21" cy="14.5" r="6.5"/><path d="M21 14.5V10.5M19 5.5h4M21 5.5v2.5"/></g></svg>',
  razred: '<svg viewBox="0 0 30 26"><path d="M9 3h12v5a6 6 0 0 1-12 0zM9 5H5v2a4 4 0 0 0 4 4M21 5h4v2a4 4 0 0 1-4 4M15 14v5M10.5 22h9" fill="none" stroke="#ffd23c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
KI.pokal = KI.razred; KI.finale = KI.razred;
const KN = { pokal: 'Cup', finale: 'Final', razred: 'Class cup', dirka: 'Race', dvoboj: 'Duel', kronometer: 'Time trial' };
const css = document.createElement('style'); css.textContent = `
.m4 li { display: block !important; padding: 0 !important; position: relative; overflow: hidden; flex: 0 0 auto !important; border-radius: 12px !important; background: #0a1326 !important; }
.m4 .im { position: absolute; inset: 0; background: #0a1326 center/cover; }
.m4 .fl { position: absolute; width: 38px; height: 26px; border-radius: 4px; background: center/cover; box-shadow: 0 0 0 2px rgba(255,255,255,.85), 0 2px 6px rgba(0,0,0,.6); }
.m4 .fl + .fl { margin-left: 30px; } .m4 .fl + .fl + .fl { margin-left: 60px; }
.m4 .ki { position: absolute; width: 52px; height: 45px; padding: 4px; border-radius: 11px; background: rgba(8,14,28,.82); box-shadow: inset 0 0 0 1.5px rgba(255,255,255,.3); }
.m4 .ki svg { width: 100%; height: 100%; display: block; }
.m4 .cr { position: absolute; background: center/contain no-repeat; filter: drop-shadow(0 5px 5px rgba(0,0,0,.7)); }
.m4 .km { position: absolute; font: 900 italic 15px/1 var(--f-ui); color: #fff; background: rgba(8,14,28,.82); padding: 4px 7px; border-radius: 6px; }
.m4 .nm { font: 700 10px/1.1 var(--f-ui); color: #c9d4e6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.m4 .nm .st { color: #ffd23c; }
.m4 .go { height: 28px !important; padding: 0 12px !important; font-size: 13px !important; }
.m4 em { font-size: 10px !important; }
@media (orientation: landscape) { .atl-over.near .atl-list.Fw { width: min(520px, 58%) !important; } .atl-over.near .atl-list.Fw { max-height: calc(100% - 70px) !important; } .m4.F li { min-height: 190px; } .m4.F .cr { width: 132px; height: 70px; } }
.m4.F { padding-bottom: 12px !important; }
/* D: velike kartice, slika proge čez vso širino, avto spredaj */
.m4.D li { height: 150px; }
.m4.D .im { bottom: 34px; }
.m4.D .im::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(8,14,28,0) 55%, rgba(8,14,28,.9) 100%); }
.m4.D .fl { left: 8px; top: 8px; } .m4.D .km { left: 8px; top: 42px; }
.m4.D .ki { right: 8px; top: 8px; }
.m4.D .cr { left: 50%; transform: translateX(-50%); bottom: 26px; width: 150px; height: 78px; }
.m4.D .bt { position: absolute; left: 0; right: 0; bottom: 0; height: 34px; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 0 8px; background: rgba(8,14,28,.92); }
/* E: mreža ploščic v dveh stolpcih */
.m4.E { display: grid !important; grid-template-columns: 1fr 1fr; gap: 7px !important; align-content: start; }
.m4.E li { height: 138px; }
.m4.E .im { bottom: 50%; }
.m4.E .fl { left: 6px; top: 6px; width: 32px; height: 22px; } .m4.E .km { right: 6px; top: 34px; font-size: 13px; }
.m4.E .ki { left: 6px; bottom: 30px; width: 40px; height: 35px; padding: 3px; }
.m4.E .cr { right: 2px; bottom: 26px; width: 104px; height: 56px; }
.m4.E .bt { position: absolute; left: 0; right: 0; bottom: 0; height: 26px; display: flex; align-items: center; justify-content: space-between; gap: 4px; padding: 0 6px; }
.m4.E .go { height: 22px !important; padding: 0 8px !important; font-size: 11px !important; }
/* F: vodoraven trak visokih kart */
.m4.F { display: flex !important; flex-direction: row !important; overflow-x: auto !important; overflow-y: hidden !important; gap: 8px !important; align-items: stretch; }
.m4.F li { width: 168px; height: auto; min-height: 236px; }
.m4.F .im { bottom: auto; height: 46%; }
.m4.F .fl { left: 8px; top: 8px; } .m4.F .km { right: 8px; top: 8px; }
.m4.F .cr { left: 50%; transform: translateX(-50%); top: 31%; width: 156px; height: 82px; }
.m4.F .ki { left: 8px; top: 42px; width: 44px; height: 38px; }
.m4.F .bt { position: absolute; left: 0; right: 0; bottom: 0; display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 0 6px 8px; text-align: center; }
.m4.F .bt .nm { max-width: 100%; }
.m4.F .go { width: 100%; }
`; root.appendChild(css);
const stars = (e) => '<span class="st">' + '★'.repeat(e.zvezdice | 0) + '<span style="opacity:.35">' + '★'.repeat(3 - (e.zvezdice | 0)) + '</span></span>';
function row(li, e) {
  const id = e.tracks[0], n = e.tracks.length, full = (e.en && e.en.name) || e.name, single = n === 1, nm = single ? full.split(' · ').pop() : full;
  const L = e.tracks.reduce((a, t) => a + lenOf(t), 0), km = (single ? lenOf(id) : L).toFixed(1) + ' km';
  const act = li.querySelector('button.go, em'); const actH = act ? act.outerHTML : '';
  const fl = e.tracks.slice(0, 3).map(t => '<span class="fl" style="background-image:url(' + flagOf(t) + ')"></span>').join('');
  li.innerHTML = '<span class="im" style="background-image:url(assets/tracks/' + id + '.webp)"></span>' + fl + (L > 0 ? '<span class="km">' + km : '<span class="km" style="display:none">') + (n > 1 ? ' · ' + n + '×' : '') + '</span><span class="ki">' + KI[e.kind] + '</span><span class="cr" style="background-image:url(' + car(e) + ')"></span><span class="bt"><span class="nm">' + nm + ' ' + stars(e) + '</span>' + actH + '</span>';
}
function fix() { const L = root.querySelector('.atl-list'); if (!L || L.dataset.m4) return; L.dataset.m4 = 1; L.classList.add('m4w', V + 'w'); L.querySelector('ol').classList.add('m4', V);
  const evs = Object.values(all); L.querySelectorAll('li').forEach(li => { const b = li.querySelector('[data-go]'); const nm = li.querySelector('b').textContent; const e = b ? all[b.dataset.go] : evs.find(x => ((x.en && x.en.name) || x.name) === nm); if (e) row(li, e); }); }
new MutationObserver(fix).observe(root, { childList: true, subtree: true }); fix();
})()
