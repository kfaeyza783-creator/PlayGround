#!/usr/bin/env bash
set -Eeuo pipefail

PROJECT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
TIMEFORMAT='real %3R\nuser %3U\nsys %3S'
time cd -- "$PROJECT_DIR"
: "${RUNTIME_DIR:?RUNTIME_DIR must point to the OMGithub runtime}"
: "${OPENCODE_WEB_DIR:?OPENCODE_WEB_DIR must point to the worker metadata directory}"
PORT="${PORT:-3000}"
export PORT

[[ "$PORT" =~ ^[0-9]+$ ]] || { echo 'PORT must be numeric.' >&2; exit 1; }
[[ -f "$RUNTIME_DIR/scripts/default-start.mjs" ]] || { echo "Missing runtime startup helper: $RUNTIME_DIR/scripts/default-start.mjs" >&2; exit 1; }
/usr/bin/time -p mkdir -p -- "$OPENCODE_WEB_DIR"

# The runtime helper installs Vite dependencies when their lock/package stamp changes,
# builds into PROJECT_DIR/dist, writes deployment-output.json, then serves in foreground.
/usr/bin/time -p node "$RUNTIME_DIR/scripts/default-start.mjs"
