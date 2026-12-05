#!/bin/sh
# Builds the Lull board from web/src into two files:
#   web/dist/lull-standby.html  the page published on claude.ai (no document skeleton)
#   LullStandby/board.html      the full document the iPad app loads
set -e
cd "$(dirname "$0")"
SRC=src
PARTS="00-head.html 01-css-base.css 02-css-stillwater.css 03-css-ink.css 04-css-terminal.css 05-css-console.css 06-css-horizon.css 07-body.html 10-core.js 11-reader.js 12-music.js 13-tools.js 14-sheets.js 15-native.js 20-look-stillwater.js 21-look-ink.js 22-look-terminal.js 23-look-console.js 24-look-horizon.js 30-boot.js"
mkdir -p dist
: > dist/lull-standby.html
for p in $PARTS; do cat "$SRC/$p" >> dist/lull-standby.html; done

RESET=':root{color-scheme:light;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}'
{
  printf '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><style>%s</style></head><body>' "$RESET"
  cat dist/lull-standby.html
  printf '</body></html>\n'
} > ../LullStandby/board.html

# syntax check of the inline app script
awk '/^<script>$/{f=1;next} /^<\/script>$/{f=0} f' dist/lull-standby.html > dist/check.js
node --check dist/check.js && echo "SYNTAX OK"
rm -f dist/check.js
wc -c dist/lull-standby.html ../LullStandby/board.html
