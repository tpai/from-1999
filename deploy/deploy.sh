#!/usr/bin/env bash
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(dirname "$HERE")
if [ -f "$HERE/.env" ]; then . "$HERE/.env"; fi
: "${HOST:?set HOST in deploy/.env}"
OUT=$(mktemp -d)
trap 'rm -rf "$OUT"' EXIT

mkdir -p "$OUT/site"
cp "$ROOT/index.html" "$OUT/site/index.html"
for f in play.js night-assets.js net-sfx.js printer-design.js trash-design.js monitor.js vga-plug.js cable-relief.js keyboard.js mouse.js pen-glyphs.js w31-assets.js w31-games.js dr-hello.js w31.js printer-sfx.js desk95-assets.js desk95.js paint95.js nsm.js; do
  cp "$ROOT/$f" "$OUT/site/$f"
  h=$(shasum -a 256 "$ROOT/$f" | cut -c1-12)
  python3 - "$OUT/site/index.html" "$f" "$h" <<'PY'
import sys
p, f, h = sys.argv[1:]
s = open(p, encoding='utf-8').read()
a = f'src="{f}"'
assert s.count(a) == 1, f'{a} 應該剛好出現一次，實際 {s.count(a)} 次'
open(p, 'w', encoding='utf-8').write(s.replace(a, f'src="{f}?v={h}"'))
PY
done
mkdir -p "$OUT/conf.d"
cp "$HERE/nginx.conf" "$OUT/conf.d/default.conf"
cp "$HERE/compose.yml" "$OUT/"

ssh "$HOST" 'mkdir -p ~/from-1999/site && rm -f ~/from-1999/nginx.conf'
rsync -a --delete --exclude site "$OUT/" "$HOST:from-1999/"
rsync -a --delete "$OUT/site/" "$HOST:from-1999/site/"
ssh "$HOST" 'cd ~/from-1999 && docker compose up -d --remove-orphans && docker compose exec -T web nginx -t -q && docker compose exec -T web nginx -s reload'
echo "deployed: $(ls "$OUT/site" | tr '\n' ' ')"
