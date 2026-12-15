#!/usr/bin/env bash
# Pull the latest prices.json produced by the GitHub Actions workflow into the site directory.
set -euo pipefail

URL="${PRICES_URL:-https://raw.githubusercontent.com/CozyOct1/cozyweb-cozyai/main/public/assets/prices.json}"
TARGET_DIR="${SITE_DIR:-/opt/homelab/data/caddy/site/cozyai/assets}"
TARGET="${TARGET_DIR}/prices.json"
TMP="$(mktemp)"
trap 'rm -f "$TMP"' EXIT

curl -fsSL --max-time 60 "$URL" -o "$TMP"

python3 - "$TMP" <<'PY'
import json
import sys

with open(sys.argv[1], encoding="utf-8") as fh:
    data = json.load(fh)
products = data.get("products")
if not isinstance(products, list) or len(products) < 20:
    raise SystemExit("unexpected prices payload")
PY

if [ -f "$TARGET" ] && cmp -s "$TMP" "$TARGET"; then
  echo "prices.json unchanged"
  exit 0
fi

install -o root -g root -m 644 "$TMP" "$TARGET"
echo "prices.json updated"
