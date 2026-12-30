# meri.sh oznaka tier wx tod korak
cd /tmp/claude-0/s/127989061966/scratchpad
for od in 0,800 800,1600 1600,2400 2400,3300; do (OD=$od,$5 timeout 300 node stej.mjs /workspace/dirkaska-igra $1 $2 $3 $4 > m-$1-$2-$3-$4-${od%%,*}.json 2> e-${od%%,*}.txt; tail -n 3 e-${od%%,*}.txt) & done; wait
echo "$1 $2 $3 $4"; node povz.mjs m-$1-$2-$3-$4-*.json
