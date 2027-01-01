"""Zürich: the tram's part of an OSM extract (map calls of API 0.6, *.osm in a folder of their own), in the world's metres (x east, z south of
zurich.json's lat0/lon0): tracks, their nodes with tags, stops, buildings and the tram route relations. (c) OpenStreetMap contributors, ODbL.
    python3 -I tools/zurich/tiri-osm.py <folder with *.osm> <osm.json>     then     node tools/zurich/tiri.js <osm.json>"""
import sys,glob,json,math,xml.etree.ElementTree as ET
src,out=sys.argv[1:3]
lat0,lon0=math.radians(47.3651559),math.radians(8.5456816)
a,f=6378137.0,1/298.257223563; e2=f*(2-f); W=math.sqrt(1-e2*math.sin(lat0)**2); M=a*(1-e2)/W**3; N=a/W
nodes={};ways={};rels={}
for p in sorted(glob.glob(src+'/*.osm')):
  for ev,el in ET.iterparse(p):
    if el.tag=='node':
      nodes[el.get('id')]=(math.radians(float(el.get('lon')))-lon0)*N*math.cos(lat0),-(math.radians(float(el.get('lat')))-lat0)*M,{t.get('k'):t.get('v') for t in el.findall('tag')}
      el.clear()
    elif el.tag=='way':
      T={t.get('k'):t.get('v') for t in el.findall('tag')}
      ways[el.get('id')]=(T,[n.get('ref') for n in el.findall('nd')]); el.clear()
    elif el.tag=='relation':
      T={t.get('k'):t.get('v') for t in el.findall('tag')}
      rels[el.get('id')]=(T,[(m.get('type'),m.get('ref'),m.get('role')) for m in el.findall('member')]); el.clear()
tr={k:v for k,v in ways.items() if v[0].get('railway') in('tram','rail','light_rail','narrow_gauge','construction') }
use=set(n for T,ns in tr.values() for n in ns)
res=dict(ways={k:dict(t=T,n=ns) for k,(T,ns) in tr.items()},
 nodes={n:[round(nodes[n][0],3),round(nodes[n][1],3),nodes[n][2]] for n in use if n in nodes},
 pts=[[k,round(x,2),round(z,2),T] for k,(x,z,T) in nodes.items() if T.get('railway') or T.get('public_transport') or T.get('highway')=='traffic_signals' or T.get('crossing')],
 plat={k:dict(t=T,p=[[round(nodes[n][0],2),round(nodes[n][1],2)] for n in ns if n in nodes]) for k,(T,ns) in ways.items() if T.get('railway')=='platform' or T.get('public_transport')=='platform'},
 bld={k:[[round(nodes[n][0],2),round(nodes[n][1],2)] for n in ns if n in nodes] for k,(T,ns) in ways.items() if T.get('building') and T.get('building') not in('roof','no')},
 rels={k:dict(t=T,m=m) for k,(T,m) in rels.items() if T.get('route')=='tram' or T.get('type')=='route' and T.get('route')=='tram'})
json.dump(res,open(out,'w'))
print(len(nodes),'nodes',len(ways),'ways',len(tr),'tracks',len(res['rels']),'routes')
