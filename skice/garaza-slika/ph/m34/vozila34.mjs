// ph/m34/vozila34.mjs: the button »Avti | Kamioni« (top right, where the sound button was; new message of 14. 12. evening) and the
//   bottom row (the cards of the vehicle before and after, the back and go buttons) for the chosen group, drawn by the game copy
//   (game_k33) itself, each captured alone on black and on white (alpha = 1 - (w - k) / 255, premultiplied colour = k; as menu34.mjs).
//   The group is a filter over the garage's order (window.__garage.ORDER, filtered in place, so prev / next go round inside the group):
//   avti = every model but category 'tovornjaki', kamioni = category 'tovornjaki' only. The vehicle shown: avti 'ris' (the photo's),
//   kamioni the first lorry of the order ('titan'). Not bought, as in the photo (the go button »Kupi · <price>«).
//   The button is a new element (.g-vrsta, CSS below); it stands where .g-snd stood in the photo (right 14 px, top 78 px, 36 px high).
// usage: node ph/m34/vozila34.mjs <avti|kamioni> <lo|hi>
//   out: ph/m34/menu/vozila_<group>_<lo|hi>/{k,w}.png (the button only), ph/m34/vozila/bar_<group>_<lo|hi>/{k,w}.png (the bottom row
//        only), info.json in both (lo 1080 x 2340, hi 2160 x 4680)
import fs from 'node:fs';
import path from 'node:path';
import { openPh, twoFrames, W } from '../open_km.mjs';
const grp = process.argv[2], res = process.argv[3] || 'lo';
if (grp !== 'avti' && grp !== 'kamioni') throw new Error('group: avti | kamioni');
const ref = JSON.parse(fs.readFileSync(path.join(W, 'ph/m33/opt_ref.json'), 'utf8'));
const q = Object.assign({}, ref.q, { zt: '20.63', ztc: '0,3.7943245660988767,8.109723736048965', ra: '0' });
const dsf = res === 'hi' ? 5.625 : 2.8125;
const url = 'file://' + W + '/game_k33/garaza.html?' + Object.entries(q).map(([k, v]) => k + '=' + v).join('&');
const outB = path.join(W, 'ph/m34/menu', 'vozila_' + grp + '_' + res), outR = path.join(W, 'ph/m34/vozila', 'bar_' + grp + '_' + res);
fs.mkdirSync(outB, { recursive: true }); fs.mkdirSync(outR, { recursive: true });
const BTN_CSS = '.g-vrsta{position:fixed;z-index:3;right:14px;top:78px;height:36px;display:flex;align-items:stretch;gap:2px;padding:2px;'
  + 'box-sizing:border-box;border-radius:18px;background:rgba(12,14,19,.62);border:1.5px solid rgba(255,255,255,.35)}'
  + '.g-vrsta button{all:unset;display:grid;place-items:center;padding:0 11px;border-radius:14.5px;font:italic 900 13px/1 var(--f);'
  + 'letter-spacing:.06em;color:#e9eef7;text-transform:uppercase;white-space:nowrap}'
  + '.g-vrsta button.on{background:#e9eef7;color:#142033}';
const { br, pg } = await openPh({ dsf, url });
await pg.addStyleTag({ content: BTN_CSS });
const info = await pg.evaluate(async (grp) => {
  const gz = window.__garage, S = gz.S, O = gz.ORDER, MODELS = Core.MODELS;
  const cat = (id) => (MODELS.find((m) => m.id === id) || {}).cat, all = O.slice();
  const keep = all.filter((id) => (grp === 'kamioni') === (cat(id) === 'tovornjaki'));
  O.length = 0; O.push(...keep);
  S.guide = 1; if (grp === 'kamioni') S.car = keep[0]; if (S.rent === S.car) S.rent = null;
  gz.render();
  const imgs = [...document.querySelectorAll('#g-low .th img')];
  await Promise.all(imgs.map((i) => (i.decode ? i.decode().catch(() => null) : null)));
  // the button: a new element after .g-snd (that one hidden, as in the confirmed picture where it was deleted)
  const snd = document.getElementById('g-snd'); snd.style.display = 'none';
  const b = document.createElement('div'); b.className = 'g-vrsta'; b.id = 'g-vrsta'; b.setAttribute('role', 'group');
  b.innerHTML = '<button data-v="avti">Avti</button><button data-v="kamioni">Kamioni</button>';
  b.querySelector('[data-v="' + grp + '"]').classList.add('on'); snd.after(b);
  if (document.fonts) await document.fonts.ready;
  const tx = (e) => (e ? e.textContent.trim().replace(/\s+/g, ' ') : null), rc = (e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((v) => +v.toFixed(2)); };
  const M = (id) => MODELS.find((m) => m.id === id) || {};
  return { group: grp, car: S.car, own: !!(S.cars[S.car] && S.cars[S.car].own), order: O.slice(), order_all: all.length,
    lorries: all.filter((id) => cat(id) === 'tovornjaki').map((id) => [id, M(id).name]),
    cards: ['g-prev', 'g-next'].map((id) => tx(document.querySelector('#' + id + ' .nm'))), thumbs: imgs.length,
    thumbs_ok: imgs.map((i) => i.complete && i.naturalWidth > 0),
    go: tx(document.getElementById('g-go')), go_cls: document.getElementById('g-go').className,
    rent_hidden: document.getElementById('g-rent').hidden, sub: tx(document.getElementById('g-sub')),
    track: tx(document.getElementById('g-track')), button: rc(b), button_parts: [...b.children].map((e) => [tx(e), e.className, rc(e)]),
    low: rc(document.getElementById('g-low')), cars2: rc(document.querySelector('#g-low .g-cars2')), foot: rc(document.querySelector('#g-low .g-foot')),
    font: document.fonts ? document.fonts.check('italic 900 13px Roboto') : null };
}, grp);
const shoot = async (css, dir) => {
  for (const [bg, f] of [['#000', 'k.png'], ['#fff', 'w.png']]) {
    const st = await pg.addStyleTag({ content: css + ' html,body{background:' + bg + '!important}' });
    await twoFrames(pg); await pg.screenshot({ path: path.join(dir, f) });
    await pg.evaluate((e) => e.remove(), st);
  }
};
await shoot('body *:not(#g-vrsta):not(#g-vrsta *){visibility:hidden!important} #g-vrsta{visibility:visible!important}', outB);
await shoot('body *{visibility:hidden!important} #g-low .g-cars2,#g-low .g-cars2 *,#g-low .g-foot,#g-low .g-foot *{visibility:visible!important}'
  + ' #g-low .g-foot [hidden]{display:none!important}', outR);
info.q = q; info.dsf = dsf; info.button_css = BTN_CSS;
for (const d of [outB, outR]) fs.writeFileSync(path.join(d, 'info.json'), JSON.stringify(info, null, 1));
console.log(JSON.stringify(info));
await br.close();
