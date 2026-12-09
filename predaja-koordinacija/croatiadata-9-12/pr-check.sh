#!/bin/bash
R=repos/jurekopac26-beep/dirkaska-igra
for n in "$@"; do
  p=$(gh api $R/pulls/$n --jq '[.state,.draft,.mergeable_state,.head.ref,.head.sha,.base.ref,([.labels[].name]|join(",")),.title]|@tsv' 2>/dev/null)
  IFS=$'\t' read -r st dr ms ref sha base lab title <<<"$p"
  cr=$(gh api "$R/commits/$sha/check-runs?per_page=100" --jq '[.check_runs[]|select(.conclusion=="failure" or .conclusion=="timed_out")|.name]|unique|join(";")' 2>/dev/null)
  pend=$(gh api "$R/commits/$sha/check-runs?per_page=100" --jq '[.check_runs[]|select(.status!="completed")]|length' 2>/dev/null)
  ok=$(gh api "$R/commits/$sha/check-runs?per_page=100" --jq '[.check_runs[]|select(.conclusion=="success")]|length' 2>/dev/null)
  echo "#$n | $st d=$dr | $ms | $ref <- $base | lab=$lab | ok=$ok pend=$pend | FAIL=$cr | ${title:0:50}"
done
