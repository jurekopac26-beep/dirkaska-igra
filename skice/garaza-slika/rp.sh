cd /tmp/claude-0/s/684265955527/scratchpad/g
rp() { node ph/m33/run33.mjs "$1" "$2" "$(python3 -I -c 'import json,sys;o=json.load(open(sys.argv[1]));o["q"].setdefault("color",None);print(json.dumps(o))' ph/m34/f/$1/opt.json)"; }
for n in "$@"; do rp $n hi 2>&1 | tail -1; done
