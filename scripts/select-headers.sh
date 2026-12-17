#!/usr/bin/env bash
# Back-compat wrapper — prefer scripts/pages-build.sh
exec "$(cd "$(dirname "$0")" && pwd)/pages-build.sh"
