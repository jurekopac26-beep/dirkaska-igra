import json,sys
q=json.load(open(sys.argv[1]))
s=open('predloga.html').read()
d=json.dumps(q,ensure_ascii=False).replace('</','<\\/')
open('index.html','w').write(s.replace('__PODATKI__',d))
print(len(q),'vprašanj')
