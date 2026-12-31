// node rock-breg.js ROOT '[4,0.02]' [--write|--check]: def.rock po pravilu tools/brez-ograje.js, a iz risanih tal (z bregom)
const [,,ROOT,unf,mode]=process.argv,fs=require('fs'),path=require('path');
const sv=require(path.join(ROOT,'tests/lib/svet.js')),bw=sv.buildWorld,tla=require('./risana-tla.js');
sv.buildWorld=(C,id)=>{const W=bw(C,id,{podatki:true});W.out.groundH=tla(W);return W;};
const {meri,razlika}=require(path.join(ROOT,'tools/brez-ograje.js')),C=require(path.join(ROOT,'tests/lib/core.js')).loadCore(),d=C.TRACKS.find(t=>t.id==='tapini');
if(unf!=='-')d.unfenced=JSON.parse(unf);const R=meri(C,'tapini');for(const sd of[-1,1]){const v=R.filter(r=>r[0]===sd).flatMap(r=>r[2]).sort((a,b)=>a-b);console.log(sd<0?'levo':'desno',v.length*2.5,'m; odmik od osi',v[0]/10,'do',v.at(-1)/10,'mediana',v[v.length>>1]/10);}
if(mode==='--check'){const w=razlika(d.rock,R);console.log('razlika do zapisa',w.toFixed(2),'m');process.exit(w<=0.3?0:1);}
if(mode==='--write'){const F=path.join(ROOT,'js/tracks/tapini.js');fs.writeFileSync(F,fs.readFileSync(F,'utf8').replace(/^    unfenced: .*$/m,'    unfenced: '+unf.replace(',',', ')+',').replace(/^    rock: \[.*\],$/m,()=>'    rock: '+JSON.stringify(R)+','));}
