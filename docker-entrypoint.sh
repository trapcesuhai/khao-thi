#!/bin/sh
set -eu

jq -n \
  --arg VITE_API_URL "${VITE_API_URL:-}" \
  --arg VITE_ENTRANCE_TEST_ORIGIN "${VITE_ENTRANCE_TEST_ORIGIN:-}" \
  '{
    VITE_API_URL: $VITE_API_URL,
    VITE_ENTRANCE_TEST_ORIGIN: $VITE_ENTRANCE_TEST_ORIGIN
  }' | awk 'BEGIN { print "window.__APP_CONFIG__ = " } { print } END { print ";" }' > /usr/share/nginx/html/env-config.js

if ! grep -q '/env-config.js' /usr/share/nginx/html/index.html; then
  sed -i 's#</head>#<script src="/env-config.js"></script></head>#' /usr/share/nginx/html/index.html
fi

exec nginx -g 'daemon off;'
