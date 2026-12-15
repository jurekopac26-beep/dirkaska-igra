#!/bin/bash
# Fizika Test V1: zgradi ločeno testno kopijo veje physics-test-v1 (Cloudflare Worker physics-test-v1) in jo po želji objavi.
# Uporaba: tools/nova/testna-stran/objavi.sh [--objavi] [mapa]
#   mapa      delovna mapa zunaj repozitorija (privzeto ${TMPDIR:-/tmp}/testna-stran): site/ (~290 MB), info.json, worker.js, wrangler.jsonc
#   --objavi  po gradnji še wrangler deploy; potrebuje CLOUDFLARE_ACCOUNT_ID in žeton Cloudflare v omrežju okolja (glej README.md)
# Stran streže index.html in garaza.html iz gradnje, vse drugo bere z raw.githubusercontent.com pri commitu iz info.json:
# zato mora biti HEAD že pushan na origin/physics-test-v1.
set -euo pipefail
OBJAVI=0; MAPA=""
for a in "$@"; do case "$a" in --objavi) OBJAVI=1 ;; -*) echo "neznana možnost $a" >&2; exit 2 ;; *) MAPA="$a" ;; esac; done
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../../.." && pwd)"
MAPA="${MAPA:-${TMPDIR:-/tmp}/testna-stran}"
mkdir -p "$MAPA"; MAPA="$(cd "$MAPA" && pwd)"
case "$MAPA/" in "$REPO"/*) echo "mapa mora biti zunaj repozitorija: $MAPA" >&2; exit 1 ;; esac
cd "$REPO"
VEJA="$(git rev-parse --abbrev-ref HEAD)"; COMMIT="$(git rev-parse HEAD)"
[ "$VEJA" = physics-test-v1 ] || { echo "veja je $VEJA, pričakujem physics-test-v1" >&2; exit 1; }
git fetch -q origin physics-test-v1
git merge-base --is-ancestor "$COMMIT" origin/physics-test-v1 || { echo "HEAD $COMMIT ni na origin/physics-test-v1: najprej push" >&2; exit 1; }
REPO_GH="${REPO_GH:-$(git remote get-url origin | sed -E 's#^.*[:/]([^/:]+/[^/]+)$#\1#; s#\.git$##')}"
code="$(curl -s -o /dev/null -w '%{http_code}' "https://raw.githubusercontent.com/$REPO_GH/$COMMIT/sw.js" || true)"
[ "$code" = 200 ] || { echo "raw.githubusercontent.com za $REPO_GH@$COMMIT vrne $code" >&2; exit 1; }

# the game's own file set as committed (not the working tree), stamped as a published copy, kept away from search engines
rm -rf "$MAPA/site"; mkdir -p "$MAPA/site"
git archive "$COMMIT" index.html garaza.html temni-nacin.html zasebnost.html privacy.html sw.js manifest.webmanifest js css assets fonts icons | tar -x -C "$MAPA/site"
GAME_ROOT="$MAPA/site" node tools/stamp.js
GAME_ROOT="$MAPA/site" node tools/stamp.js --check-stamped
printf '/*\n  X-Robots-Tag: noindex, nofollow\n' > "$MAPA/site/_headers"
cp "$HERE/worker.js" "$HERE/wrangler.jsonc" "$MAPA/"
printf '{ "veja": "%s", "branch": "%s", "repo": "%s", "commit": "%s", "opis": "Fizika Test V1: locena preizkusna razlicica, ni produkcija" }\n' \
  "$VEJA" "$VEJA" "$REPO_GH" "$COMMIT" > "$MAPA/info.json"
echo "zgrajeno: $COMMIT, datotek $(find "$MAPA/site" -type f | wc -l), $(du -sm "$MAPA/site" | cut -f1) MB, mapa $MAPA"

if [ "$OBJAVI" = 1 ]; then
  [ -n "${CLOUDFLARE_ACCOUNT_ID:-}" ] || { echo "nastavi CLOUDFLARE_ACCOUNT_ID (README.md)" >&2; exit 1; }
  cd "$MAPA"
  # the environment's proxy puts the real token in place of this stand-in; the output never shows an e-mail address
  CLOUDFLARE_API_TOKEN="${CLOUDFLARE_API_TOKEN:-dummy-token-replaced-by-the-proxy-0000000000}" WRANGLER_SEND_METRICS=false \
    NODE_USE_ENV_PROXY=1 WRANGLER_HIDE_BANNER=true NODE_NO_WARNINGS=1 timeout 600 npx --yes wrangler@4.173.1 deploy 2>&1 \
    | sed -E 's/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/<email>/g'
fi
