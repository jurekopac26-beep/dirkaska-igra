window.__V='C';window.__LIT=['school','openroads','circuit','street','rally'];
(() => {
const V = window.__V || 'A', LIT = window.__LIT || ['school'];
const root = document.getElementById('menu-host').shadowRoot, atl = root.querySelector('.atl'), caps = root.querySelector('.atl-caps');
const br = atl.getBoundingClientRect(), W = br.width, land = W > br.height, r = land ? 78 : 58;
const P = { A: [.58, r, r * 2.0], B: [.74, r * 1.15, r * 2.1], C: [.42, r, r * 2.2] }[V];
const holes = [];
root.querySelectorAll('.atl-cap').forEach(c => { const lit = LIT.includes(c.dataset.cap); const cs = getComputedStyle(c), b = c.getBoundingClientRect();
  const dx = parseFloat(cs.getPropertyValue('--dx')) || 0, pin = parseFloat(cs.getPropertyValue('--pin')) || 20;
  if (lit) { holes.push([b.left - br.left - dx, b.bottom - br.top + pin - r * .25]); if (V === 'B') { c.style.outline = '3px solid #ffc928'; c.style.boxShadow = '0 0 16px rgba(255,201,40,.8)'; } }
  else { c.style.filter = 'grayscale(' + (V === 'C' ? .6 : .85) + ') brightness(' + (V === 'B' ? .6 : .75) + ')'; c.style.opacity = V === 'B' ? '.55' : '.7';
    if (V === 'C') { c.querySelectorAll('span, i').forEach(x => x.style.display = 'none'); c.style.padding = '0'; c.style.background = 'none'; c.style.border = '0'; c.style.boxShadow = 'none'; c.style.transform += ' scale(.8)'; } } });
const d = document.createElement('div'); d.style.cssText = 'position:absolute;inset:0;z-index:1;pointer-events:none;background:' + (V === 'B' ? 'rgba(6,10,30,' : 'rgba(8,12,22,') + P[0] + ');';
const m = holes.map(h => 'radial-gradient(ellipse ' + P[2] * 1.15 + 'px ' + P[2] * .85 + 'px at ' + h[0] + 'px ' + h[1] + 'px, transparent 0, transparent ' + Math.round(P[1] / P[2] * 55) + '%, #000 100%)');
d.style.webkitMaskImage = d.style.maskImage = m.join(','); d.style.webkitMaskComposite = 'source-in'; d.style.maskComposite = 'intersect';
atl.insertBefore(d, caps);
if (V === 'B') holes.forEach(h => { const g = document.createElement('div'); g.style.cssText = 'position:absolute;z-index:1;pointer-events:none;left:' + (h[0] - r * 1.5) + 'px;top:' + (h[1] - r * 1.1) + 'px;width:' + r * 3 + 'px;height:' + r * 2.2 + 'px;border-radius:50%;background:radial-gradient(ellipse at center, rgba(255,214,110,.22) 0, rgba(255,201,40,.10) 45%, rgba(255,201,40,0) 70%);mix-blend-mode:screen'; atl.insertBefore(g, caps); });
})()
