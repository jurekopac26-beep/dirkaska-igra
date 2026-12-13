cd /tmp/claude-0/s/637089665412/scratchpad/garaza-slika
mkdir -p ph/m32/f out_ph/final_m32
rm -f ph/m32/f/done.txt
for v in 1 2 3; do
  case $v in 1) t=_prehod_1_temna_podlaga;; 2) t=_prehod_2_kovinsko_podnozje;; 3) t=_prehod_3_steklena_plosca;; esac
  s=$(date +%s); venv/bin/python -I ph/m32/final32.py ph/m31/f/n1 $v $t out_ph/final_m32/ > ph/m32/f/c$v.log 2>&1
  echo "v$v exit $? $(( $(date +%s) - s ))s" >> ph/m32/f/done.txt
done
echo ALL_DONE >> ph/m32/f/done.txt
