import json,sys,glob,os
f=max(glob.glob('/root/.claude/projects/-home-user/5647fd9c-6715-512d-844f-1124441814fa/tool-results/mcp-claude-artifacts-blob-*.txt'),key=os.path.getmtime)
for l in open(f):
    l=l.strip()
    if not l.startswith('{'): continue
    try:d=json.loads(l)
    except: continue
    x=d.get('data',{})
    if 'odgovor' in x: print(d['id'],'v',d['version'],'|',x['stanje'],'|',x.get('odgovor'),'|',x.get('odgovor_opis'),'|',x.get('opomba'),'|',x.get('odgovorjeno','')[11:19],'| prebrano' if x.get('prebrano') else '')
