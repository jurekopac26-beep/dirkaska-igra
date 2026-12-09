import json,sys
L='/tmp/claude-0/s/139663985118/scratchpad/claude-0/a/00000000-0000-0000-0000-000000000000/scratchpad/artifact-files/550b8e88-2c2d-4701-ac90-1358e42ad47c/index.html'
B='/tmp/claude-0/s/139663985118/scratchpad/odlocitve/'
live=open(L).read(); tpl=open(B+'predloga.html').read()
pre,post=tpl.split('__PODATKI__')
assert live.startswith(pre) and live.endswith(post), 'predloga se razlikuje'
data=json.loads(live[len(pre):len(live)-len(post)].replace('<\\/','</'))
mine=json.load(open(B+'vprasanja-slike.json'))
li={x['id'] for x in data}
add=[x for x in mine if x['id'] not in li]
print('live',len(data),'dodano',[x['id'] for x in add],'samo live',[x['id'] for x in data if x['id'] not in {m['id'] for m in mine}])
json.dump(data+add,open(B+'vprasanja-slike.json','w'),ensure_ascii=False,indent=1)
