// Izpiše vrstni red avtov, cene in shranjeni profil garaže (za izbiro avta v maketi).
import { openPh, W } from '../open_km.mjs';
const q = 'proga=Jezero&pcm=-0.5&ttd=1.4&cl=arc&c4=1&dm=a&rr=4.1&rs=1.1&pcz=1&zp=1&zh=6&zk=0.8&zg=1.3&zn=0.132&zm=0.055&zi=0.14';
const { br, pg } = await openPh({ dsf: 1, url: 'file://' + W + '/game_k28/garaza.html?' + q, scout: false });
const o = await pg.evaluate(() => {
  const g = window.__garage, S = g.S;
  const cars = g.ORDER.map((id, i) => { const M = Core.MODELS.find(m => m.id === id); return [i, id, M.name || '', M.cat || '', Core.CAREER.car[id] || 0]; });
  const ls = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); ls[k] = (localStorage.getItem(k) || '').slice(0, 600); }
  return { cars, S: JSON.stringify(S).slice(0, 3000), gameCar: g.gameCar, ls, cur: Garage3D.cur && Object.keys(Garage3D.cur).slice(0, 40) };
});
for (const c of o.cars) console.log(c.join(' | '));
console.log('S', o.S); console.log('gameCar', o.gameCar); console.log('ls', JSON.stringify(o.ls)); console.log('cur keys', o.cur);
await br.close();
