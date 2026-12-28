#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

: "${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL to capture.}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR to the screenshot output directory.}"
: "${RUNTIME_DIR:?RUNTIME_DIR must point to the browser capture runtime.}"
CAPTURE_RUNTIME="$RUNTIME_DIR/scripts/default-capture.mjs"
if [[ ! -f "$CAPTURE_RUNTIME" ]]; then
  echo "Capture runtime not found: $CAPTURE_RUNTIME" >&2
  exit 1
fi

/usr/bin/time -p mkdir -p "$CAPTURE_DIR"
# Strict mode turns page errors and failed same-origin assets into rendering defects (exit 1).
export CAPTURE_STRICT="${CAPTURE_STRICT:-1}"
export CAPTURE_START_SELECTOR="${CAPTURE_START_SELECTOR:-#start}"
exec /usr/bin/time -p node "$CAPTURE_RUNTIME"
