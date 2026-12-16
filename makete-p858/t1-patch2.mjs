import fs from 'fs';
const f='js/kariera-atlas-svet.js'; let s=fs.readFileSync(f,'utf8');
const rep=(a,b)=>{ if(s.split(a).length!==2) throw new Error('ni/več: '+a); s=s.replace(a,b); };
rep("TW = 2048, TH = 2048, d = new Uint8Array","TW = NV2 ? 1024 : 2048, TH = NV2 ? 4096 : 2048, d = new Uint8Array");
rep("TEX.generateMipmaps = true; TEX.anisotropy = 2;","TEX.generateMipmaps = true; TEX.anisotropy = NV2 ? 8 : 2;");
rep("1 - Math.hypot(u - cu, (v - cv) / .55) / (cr * 1.15)","1 - Math.hypot((u - cu) / (NV2 ? 2.2 : 1), (v - cv) / .55) / (cr * 1.15)");
fs.writeFileSync(f,s);
