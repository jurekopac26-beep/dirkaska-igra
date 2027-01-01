#!/bin/bash
# izpiše samo novosti na tabli od zadnjega pregleda; brez novosti: NIC
S=/tmp/claude-0/s/951215434389/scratchpad; R=repos/jurekopac26-beep/dirkaska-igra; mkdir -p $S/tb; cd $S/tb
L=$(cat zadnjic 2>/dev/null || echo 2027-01-01T02:27:00Z); N=$(date -u +%Y-%m-%dT%H:%M:%SZ)
gh api --paginate "$R/issues/2406/comments?since=$L&per_page=100" > novo.json || { echo "NAPAKA branja, čas ostane $L"; exit 1; }
python3 - <<'P'
import json,os,difflib
raw=open('novo.json').read();d=json.JSONDecoder();i=0;c=[]
while i<len(raw.rstrip()):
    o,i=d.raw_decode(raw,i);c+=o
    while i<len(raw) and raw[i].isspace():i+=1
n=0
for k in c:
    if k['id'] in (8270846930,8270927401):continue
    f=f"{k['id']}.md";b=k['body'];s=open(f).read() if os.path.exists(f) else None
    if s==b:continue
    n+=1;print('==',k['id'],k['user']['login'],k['updated_at'],'NOV' if s is None else 'SPREMENJEN')
    print(b[:3000] if s is None else '\n'.join(x for x in difflib.unified_diff(s.split('\n'),b.split('\n'),lineterm='',n=0) if not x.startswith(('---','+++','@@'))))
    open(f,'w').write(b)
if not n:print('NIC')
P
[ $? = 0 ] && echo $N > zadnjic
