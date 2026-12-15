#!/usr/bin/env bash
# Pull the latest prices.json produced by the GitHub Actions workflow into the site directory.
set -euo pipefail

URL="${PRICES_URL:-https://api.github.com/repos/CozyOct1/cozyweb-cozyai/contents/public/assets/prices.json?ref=main}"
TARGET_DIR="${SITE_DIR:-/opt/homelab/data/caddy/site/cozyai/assets}"
TARGET="${TARGET_DIR}/prices.json"
TMP="$(mktemp)"
trap 'rm -f "$TMP"' EXIT

curl -fsSL -H "Accept: application/vnd.github.raw" --retry 3 --retry-delay 5 --connect-timeout 15 --max-time 120 "$URL" -o "$TMP"

# Never replace local data with an older snapshot (e.g. from a local collector run).
decision="$(python3 - "$TMP" "$TARGET" <<'PY'
import json
import os
import sys

tmp, target = sys.argv[1], sys.argv[2]

with open(tmp, encoding="utf-8") as fh:
    new = json.load(fh)
products = new.get("products")
if not isinstance(products, list) or len(products) < 20:
    raise SystemExit("unexpected prices payload")

if os.path.exists(target):
    with open(target, encoding="utf-8") as fh:
        old = json.load(fh)
    if str(new.get("generatedAt", "")) <= str(old.get("generatedAt", "")):
        print("skip")
        sys.exit(0)

print("install")
PY
)"

if [ "$decision" = "skip" ]; then
  echo "prices.json is already up to date"
  exit 0
fi

if [ -f "$TARGET" ] && cmp -s "$TMP" "$TARGET"; then
  echo "prices.json unchanged"
  exit 0
fi

install -o root -g root -m 644 "$TMP" "$TARGET"
echo "prices.json updated"
