import fs from 'node:fs';
const D = '/tmp/claude-0/s/567718325203/scratchpad/kat/', O = '/tmp/claude-0/s/567718325203/scratchpad/or/';
const CAT = { tovornjaki: ['Truck', '#e0a020', ['titan', 'kamen', 'cisterna', 'zrcalni'], 'chapman'], teren: ['Off-Road', '#7a9a3a', ['medved', 'pescenjak', 'hrosc', 'truck'], 'ella'], klasika: ['Classic', '#c0503a', ['muscle', 'jastreb', 'gad', 'blisk'], 'sacalobra'],
  elektricni: ['Electric', '#2ab7b0', ['ev', 'jezek', 'vidra'], 'izoard'], posebni: ['Special', '#8a6fd0', ['goljat', 'predsednik', 'superkombi', 'vran'], 'gudauri'], reli: ['Rally', '#3f7fe0', ['rally', 'lev', 'zmaj'], 'tatev'],
  super: ['Supercar', '#e07a20', ['strega', 'perun', 'skorpijon'], 'kotor'], dirkalni: ['Racing', '#d43a2f', ['formula', 'lm', 'kozorog'], 'spa'], sportni: ['Sports Car', '#2f8fd6', ['kaze', 'vortex', 'sokol'], 'hakone'], mali: ['Small Car', '#f2c230', ['pico', 'miska'], 'trebevic'] };
const ORDER = ['tovornjaki', 'teren', 'klasika', 'elektricni', 'posebni', 'reli', 'super', 'dirkalni', 'sportni', 'mali'];
const CAR = {}; for (const c of Object.values(CAT)) for (const id of c[2]) CAR[id] = 'data:image/png;base64,' + fs.readFileSync(D + 'cars/' + id + '.png').toString('base64');
const IMG = {}; for (const c of Object.values(CAT)) { const t = c[3]; IMG[t] = fs.existsSync(O + t + '.jpg') ? 'data:image/jpeg;base64,' + fs.readFileSync(O + t + '.jpg').toString('base64') : 'assets/tracks/ovinek/' + t + '.webp'; }
const run = (V, CAT, ORDER, CAR, IMG) => { const root = document.getElementById('menu-host').shadowRoot, list = root.querySelector('.atl-list'), v = window.__game.kariera();
  const all = []; v.atlas.stopnje.forEach(s => s.dogodki.forEach(e => all.push(e))); const ev = ORDER.map(c => all.find(e => e.cat === c)).filter(Boolean).map(e => ({ ...e, stanje: 'odprt' }));
  const t = document.createElement('div'); t.innerHTML = AtlasDogodki.html({ id: 'x', name: 'CLASS CUPS', c: '#e0a020', icon: '' }, ev, all, ev.length + ' cups · one per car class', '');
  list.querySelector('ol').replaceWith(t.querySelector('ol')); const hb = list.querySelector('header b'), hs = list.querySelector('header small'); hb && (hb.textContent = 'CLASS CUPS'); hs && (hs.textContent = ev.length + ' cups · one per car class');
  const land = innerWidth > innerHeight; const lis = [...list.querySelectorAll('.ad-card')];
  const mk = (css, html) => { const d = document.createElement('div'); d.style.cssText = css; if (html) d.innerHTML = html; return d; };
  lis.forEach((li, i) => { const e = ev[i], C = CAT[e.cat], [nm, col, cars, pic] = C; li.classList.remove('off'); li.style.position = 'relative'; li.style.overflow = 'hidden';
    const im = li.querySelector('.ad-im'), cr = li.querySelector('.ad-cr'); cr && cr.remove(); const km = li.querySelector('.ad-km'), fl = li.querySelector('.ad-fl');
    const tag = (extra) => mk('position:absolute;z-index:3;padding:3px 8px 3px 7px;border-radius:4px;background:' + col + ';color:#14181c;font:900 italic 11px/1 var(--f-ui);letter-spacing:.07em;text-transform:uppercase;box-shadow:0 2px 6px rgba(0,0,0,.4);' + extra, nm);
    const car = (id, css) => { const g = document.createElement('img'); g.src = CAR[id]; g.style.cssText = 'position:absolute;z-index:2;filter:drop-shadow(0 7px 5px rgba(0,0,0,.55));' + css; return g; };
    if (V === 1) { im.style.backgroundImage = 'url(' + IMG[pic] + ')'; li.appendChild(car(cars[0], 'height:68px;left:56%;bottom:44px;transform:translateX(-50%)')); li.appendChild(tag(land ? 'left:8px;top:68px' : 'left:132px;top:13px')); }
    if (V === 2) { im.style.backgroundImage = 'linear-gradient(180deg,rgba(10,14,18,.0) 35%,rgba(10,14,18,.55) 100%),repeating-linear-gradient(115deg,rgba(255,255,255,.07) 0 18px,rgba(255,255,255,0) 18px 36px),linear-gradient(135deg,' + col + ' 0%,#2a3440 115%)';
      li.appendChild(mk('position:absolute;z-index:1;right:10px;top:62px;left:0;text-align:right;font:900 italic 40px/1 var(--f-ui);letter-spacing:.02em;text-transform:uppercase;color:rgba(255,255,255,.2);white-space:nowrap;overflow:hidden', nm));
      const n = cars.length, w = Math.min(31, 94 / n); cars.forEach((id, j) => li.appendChild(car(id, 'width:' + w + '%;left:' + (3 + j * (94 / n) + (94 / n - w) / 2) + '%;bottom:' + (36 + (j % 2) * 5) + 'px'))); }
    if (V === 3) { im.style.backgroundImage = 'radial-gradient(ellipse 60% 26% at 36% 62%,rgba(255,255,255,.3),rgba(255,255,255,0) 70%),linear-gradient(180deg,#3d4a57 0%,#566575 56%,#2c3540 57%,#1f262e 100%)';
      li.appendChild(mk('position:absolute;z-index:1;left:0;top:0;bottom:0;width:6px;background:' + col)); li.appendChild(car(cars[0], 'height:72px;left:36%;bottom:44px;transform:translateX(-50%)')); li.appendChild(tag(land ? 'left:8px;top:68px' : 'left:132px;top:13px')); const ki = li.querySelector('.ad-ki'); ki && (ki.style.display = 'none');
      const th = mk('position:absolute;z-index:2;right:8px;top:8px;display:flex;flex-direction:column;gap:3px'); (e.tracks || []).slice(0, 3).forEach((id, j) => { const src = ['assets/tracks/' + id + '.webp'][0];
        th.appendChild(mk('width:' + (land ? 62 : 96) + 'px;height:29px;border-radius:4px;border:1.5px solid rgba(255,255,255,.85);background:#223 url(' + src + ') center/cover;box-shadow:0 2px 5px rgba(0,0,0,.45);position:relative', '<span style="position:absolute;left:3px;bottom:2px;font:800 9px/1 var(--f-ui);color:#fff;text-shadow:0 1px 2px #000">' + (j + 1) + '</span>')); }); li.appendChild(th);
      if (fl) fl.style.zIndex = 3; }
    if (km) km.style.zIndex = 3; });
  const sc = [list.querySelector('ol'), list].find(el => el.scrollHeight > el.clientHeight + 4); if (sc) sc.scrollTop = window.__scroll || 0;
  const r0 = lis[0].getBoundingClientRect(); window.__dump = 'cards ' + lis.length + ' card ' + Math.round(r0.width) + 'x' + Math.round(r0.height) + ' ' + ev.map(e => e.id + '=' + AtlasDogodki.name(e, all)).join('; '); };
for (const V of [1, 2, 3]) fs.writeFileSync(D + 'k' + V + '.js', '(' + run + ')(' + V + ',' + JSON.stringify(CAT) + ',' + JSON.stringify(ORDER) + ',' + JSON.stringify(CAR) + ',' + JSON.stringify(V === 1 ? IMG : {}) + ')');
