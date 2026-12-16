import fs from 'fs';
const f='js/kariera-atlas-svet.js'; let s=fs.readFileSync(f,'utf8');
const rep=(a,b)=>{ if(s.split(a).length!==2) throw new Error('ni/več: '+a); s=s.replace(a,b); };
rep("(NAR ? N3KN : [[-600, -340]","(NV >= 3 ? [[-600, -300], [185, 105], [355, 212], [409, 326], [530, 440], [584, 553], [665, 666], [770, 779], [872, 892], [918, 1005], [1800, 2150]] : NAR ? N3KN : [[-600, -340]");
rep("const NP = NAR ? 4200 : 10000,","const NP = NV >= 3 ? 7000 : NAR ? 4200 : 10000,");
fs.writeFileSync(f,s);
