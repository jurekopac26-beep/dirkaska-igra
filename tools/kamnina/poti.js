// izvozi sredinsko črto vsake nezamrznjene proge v lat/lon (izhodišče: uvoz »izhodišče«, GEO lat0/lon0, config route[0])
const vm=require("vm"),fs=require("fs"),path=require("path");global.window=global;
vm.runInThisContext(fs.readFileSync("js/geo.js","utf8"));const GEO=window.GEO.tracks;
const SKIP=new Set(["chamarel","isuna","koli","mombasa","seoul"]);const out={};
for(const f of fs.readdirSync("js/tracks")){const id=f.replace(/\.js$/,"");const src=fs.readFileSync("js/tracks/"+f,"utf8");
  global.TRACK_DEFS=[];try{vm.runInThisContext(src)}catch(e){console.error(id,"err",e.message);continue}
  const d=TRACK_DEFS.find(t=>t.id===id)||TRACK_DEFS[0];if(!d||d.test||d.pending){continue}if(SKIP.has(id)){console.error(id,"skip p14");continue}
  let o=null,src0="";const m=src.match(/izhodišče\s+(-?\d+\.\d+),\s*(-?\d+\.\d+)/);if(m){o=[+m[1],+m[2]];src0="uvoz"}
  else if(GEO[id]&&GEO[id].kind==="real"){o=[GEO[id].lat0,GEO[id].lon0];src0="geo"}
  else if(fs.existsSync(`tools/${id}/config.json`)){const c=JSON.parse(fs.readFileSync(`tools/${id}/config.json`,"utf8"));if(c.route&&c.route[0]){o=[c.route[0][0],c.route[0][1]];src0="config"}}
  if(id==="balea"){o=[45.6107785,24.6144425];src0="proge.json"}
  if(id==="bathurst"){o=[-33.43930,149.55846];src0="komentar"}
  if(!o){console.error(id,"brez izhodišča");continue}
  const P=d.points;if(!P||!P.length){console.error(id,"brez točk");continue}
  const M=6371000,c=Math.cos(o[0]*Math.PI/180);const ll=[];
  for(let i=0;i<P.length;i++){const [x,z]=P[i];ll.push([+(o[0]-z/M*180/Math.PI).toFixed(6),+(o[1]+x/(M*c)*180/Math.PI).toFixed(6)])}
  out[id]={o,src:src0,name:d.name,n:P.length,ll};}
fs.writeFileSync(process.argv[2],JSON.stringify(out));console.error(Object.keys(out).length,"prog");
