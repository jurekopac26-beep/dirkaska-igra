import fs from 'fs';
const f='js/kariera-atlas-svet.js'; let L=fs.readFileSync(f,'utf8').split('\n');
const rep=(i,a,b)=>{ if(!L[i-1].includes(a)) throw new Error('ni '+i+' '+a); L[i-1]=L[i-1].replace(a,b); };
rep(37,"const NAR = KN === 'n3' && /[?&]atlas-narava=1/.test(location.search || '');","const NV = KN === 'n3' ? +((/[?&]atlas-narava=(\\d)/.exec(location.search || '') || [0, 0])[1]) : 0, NAR = NV >= 1, VQ = NV >= 2 ? 4 : 1, NV2 = NV >= 2;");
rep(40,"NQ = KN === 'n3' ? 1.6 : 1","NQ = KN === 'n3' ? (NV2 ? 1 : 1.6) : 1");
rep(15,"const x = u / 7.5, y = v / 6,","const x = u / (NV2 ? 30 : 7.5), y = v / (NV2 ? 4.5 : 6),");
const rng=[[62,62],[64,64],[79,91],[119,119],[138,143],[152,262]]; let n=0;
for(const [a,b] of rng) for(let i=a;i<=b;i++){ L[i-1]=L[i-1].replace(/\b(v|vq) \* (\.\d)/g,(m,p,q)=>{n++;return p+' * VQ * '+q;}); }
fs.writeFileSync(f,L.join('\n')); console.log('zamenjav',n);
