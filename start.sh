#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
WEB_META_DIR="${OPENCODE_WEB_DIR:-/home/runner/work/_temp/omgithub-web}"

if [[ ! "$PORT" =~ ^[0-9]+$ ]] || (( PORT < 1 || PORT > 65535 )); then
  echo "PORT must be an integer from 1 to 65535 (got: $PORT)." >&2
  exit 1
fi

# Always synchronize dependencies from the lockfile before deciding whether a build is stale.
/usr/bin/time -p npm ci --no-audit --no-fund

needs_build=false
if [[ ! -f "$PROJECT_DIR/dist/index.html" ]] || find index.html src package.json package-lock.json vite.config.js -type f -newer dist/index.html -print -quit | grep -q .; then
  needs_build=true
fi
if [[ "$needs_build" == true ]]; then
  /usr/bin/time -p npm run build
fi

if [[ ! -f "$PROJECT_DIR/dist/index.html" ]]; then
  echo "Build did not produce $PROJECT_DIR/dist/index.html." >&2
  exit 1
fi

/usr/bin/time -p mkdir -p "$WEB_META_DIR"
/usr/bin/time -p node -e 'const fs=require("node:fs"); fs.writeFileSync(process.argv[1], JSON.stringify({project:process.argv[2], directory:process.argv[3]}));' \
  "$WEB_META_DIR/deployment-output.json" "$PROJECT_DIR" "$PROJECT_DIR/dist"

# Keep the static preview server in the foreground for the controller's tmux session.
exec /usr/bin/time -p npm run preview -- --port "$PORT" --strictPort
