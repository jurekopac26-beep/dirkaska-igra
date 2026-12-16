import fs from 'node:fs';
const D = '/tmp/claude-0/s/567718325203/scratchpad/or/';
const IMG = {}; for (const t of ['gudauri', 'tatev', 'sacalobra', 'ella', 'izoard', 'chapman']) IMG[t] = 'data:image/jpeg;base64,' + fs.readFileSync(D + t + '.jpg').toString('base64');
for (const t of ['kotor', 'trebevic']) IMG[t] = 'assets/tracks/ovinek/' + t + '.webp';
const cup = (n, st, km, r, fl, im) => ({ k: 'Cup', n, st, km: km + ' km · ' + r + ' races', fl, im });
const one = (k, n, st, km, fl, im) => ({ k, n, st, km: km + ' km', fl: [fl], im });
const V = {
  a: [cup('European Road Cup', 3, '19.2', 4, ['montenegro', 'spain', 'france'], 'kotor'), one('Race', 'Gudauri', 5, '4.8', 'georgia', 'gudauri'),
    cup('Asian Road Cup', 4, '17.6', 4, ['sri-lanka', 'china', 'kazakhstan'], 'ella'), one('Time trial', 'Sa Calobra', 3, '4.9', 'spain', 'sacalobra'),
    cup('African Road Cup', 4, '16.5', 4, ['south-africa', 'angola', 'uganda'], 'chapman'), one('Duel', 'Tatev', 5, '7.2', 'armenia', 'tatev'), one('Race', 'Izoard', 3, '5.0', 'france', 'izoard')],
  b: [cup('Mini Caucasus Road Cup', 5, '12.0', 2, ['georgia', 'armenia'], 'gudauri'), one('Time trial', 'Kotor', 5, '5.0', 'montenegro', 'kotor'),
    cup('Mini Balkan Road Cup', 3, '13.3', 3, ['bosnia-and-herzegovina', 'montenegro', 'albania'], 'trebevic'), one('Race', 'Ella', 3, '4.0', 'sri-lanka', 'ella'),
    cup('Mini Southern Africa Road Cup', 4, '11.5', 3, ['south-africa', 'angola', 'madagascar'], 'chapman'), one('Time trial', 'Sa Calobra', 3, '4.9', 'spain', 'sacalobra'),
    one('Duel', 'Izoard', 3, '5.0', 'france', 'izoard'), one('Duel', 'Tatev', 5, '7.2', 'armenia', 'tatev')],
  c: [{ h: 'STAGE 3' }, cup('Mediterranean Road Cup', 3, '13.9', 3, ['spain', 'montenegro', 'albania'], 'sacalobra'), one('Time trial', 'Izoard', 3, '5.0', 'france', 'izoard'),
    { h: 'STAGE 4' }, cup('Asian Road Cup', 4, '13.2', 3, ['sri-lanka', 'china', 'kazakhstan'], 'ella'), one('Duel', "Chapman's Peak", 4, '4.7', 'south-africa', 'chapman'),
    { h: 'STAGE 5' }, cup('Caucasus Road Cup', 5, '12.0', 2, ['georgia', 'armenia'], 'gudauri'), one('Time trial', 'Kotor', 5, '5.0', 'montenegro', 'kotor'), one('Race', 'Trebević', 5, '4.3', 'bosnia-and-herzegovina', 'trebevic')],
};
const run = (list, IMG, sec) => { const root = document.getElementById('menu-host').shadowRoot, ol = root.querySelector('.atl-list ol'); const lis = [...ol.children];
  const tpl = {}; for (const li of lis) { const s = li.querySelector('.ad-bt small'); if (!s) continue; const k = s.textContent.split(' · ')[0]; if (!tpl[k]) tpl[k] = li; }
  const out = []; const miss = [];
  for (const c of list) {
    if (c.h) { const h = document.createElement('li'); h.textContent = c.h; h.style.cssText = 'grid-column:1/-1;height:auto;min-height:0;padding:6px 4px 0;background:none;border:0;font:900 italic 15px/1 var(--f-ui);letter-spacing:.08em;color:#ffd24a;display:flex;align-items:center;gap:8px'; const r = document.createElement('span'); r.style.cssText = 'flex:1;height:2px;background:rgba(255,210,74,.35)'; h.appendChild(r); out.push(h); continue; }
    const t = tpl[c.k]; if (!t) { miss.push(c.k); continue; } const li = t.cloneNode(true); li.classList.remove('off');
    li.querySelector('.ad-im').style.backgroundImage = 'url(' + IMG[c.im] + ')'; const cr = li.querySelector('.ad-cr'); cr && cr.remove();
    li.querySelector('.ad-fl').innerHTML = c.fl.map(f => '<i style="background-image:url(assets/flags/' + f + '.svg)"></i>').join('');
    li.querySelector('.ad-km').textContent = c.km; li.querySelector('.ad-bt b').textContent = c.n;
    const sm = li.querySelector('.ad-bt small'), st = (sm.textContent.match(/[★☆]+/) || [''])[0]; sm.textContent = c.k + (sec ? '' : ' · Stage ' + c.st) + ' ' + st;
    out.push(li); }
  ol.replaceChildren(...out); ol.scrollTop = 0; const sc = root.querySelector('.atl-list'); sc.scrollTop = 0; if (window.__scroll) { const el = [ol, sc].find(e => e.scrollHeight > e.clientHeight + 4) || ol; el.scrollTop = window.__scroll; }
  window.__dump = 'cards ' + out.length + ' tpl ' + Object.keys(tpl).join(',') + (miss.length ? ' MISS ' + miss.join(',') : ''); };
for (const v of Object.keys(V)) { const used = {}; V[v].forEach(c => c.im && (used[c.im] = IMG[c.im])); fs.writeFileSync(D + v + '.js', '(' + run + ')(' + JSON.stringify(V[v]) + ',' + JSON.stringify(used) + ',' + (v === 'c') + ')'); }
