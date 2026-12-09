import json,re,subprocess,os
R='/home/user/dirkaska-igra'
q=json.load(open('vprasanja.json'))
os.makedirs('odlocitve/img',exist_ok=True)
for x in q:
    out=[]
    for n,s in enumerate(x['slike']):
        ref=s['ref']
        m=re.match(r'https://raw\.githubusercontent\.com/jurekopac26-beep/dirkaska-igra/(realizem/vaoala-o315)/(.+)$',ref)
        if m: b,p=m.groups()
        elif ref.startswith('https://claude.ai/'):
            x['povezave'].append({'opis':s['opis'],'url':ref}); continue
        else: b,p=ref.split(':',1)
        ext=os.path.splitext(p)[1].lower()
        fn=f"img/{x['id']}-{n+1}{ext}"
        r=subprocess.run(['git','-C',R,'show',f'slike/{b}:{p}'],capture_output=True)
        if r.returncode: print('MANJKA',x['id'],ref,r.stderr[:100]); continue
        open('odlocitve/'+fn,'wb').write(r.stdout)
        out.append({'src':fn,'opis':s['opis']})
    x['slike']=out
json.dump(q,open('odlocitve/vprasanja-slike.json','w'),ensure_ascii=False,indent=1)
