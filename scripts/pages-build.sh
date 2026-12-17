#!/usr/bin/env bash
# Cloudflare Pages build: env-specific _headers + site-config.js into src/.
# Production output never contains staging host strings.
# Default (main, empty, or unknown) → production. Only staging branch (or SZIG_ENV=staging) → staging.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BRANCH="${CF_PAGES_BRANCH:-}"
OVERRIDE="${SZIG_ENV:-}"

if [[ "$OVERRIDE" == "staging" || "$BRANCH" == "staging" ]]; then
  ENV_DIR="staging"
else
  ENV_DIR="production"
fi

cp "$ROOT/headers/$ENV_DIR/_headers" "$ROOT/src/_headers"
cp "$ROOT/config/$ENV_DIR/site-config.js" "$ROOT/src/assets/js/site-config.js"

echo "pages-build: branch='${BRANCH:-local}' SZIG_ENV='${OVERRIDE:-}' → $ENV_DIR (_headers + site-config.js)"
