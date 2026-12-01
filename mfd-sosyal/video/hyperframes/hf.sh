#!/usr/bin/env bash
# HyperFrames kısayolu: hızlı render için Playwright'ın chrome-headless-shell'ini kullanır.
# Kullanım: ./hf.sh render -o video.mp4   (proje klasörünün içinden: ../hf.sh ...)
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SHELL_BIN=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
if [ -z "${PRODUCER_HEADLESS_SHELL_PATH:-}" ] && [ -x "$SHELL_BIN" ]; then
  export PRODUCER_HEADLESS_SHELL_PATH="$SHELL_BIN"
fi
exec "$HERE/node_modules/.bin/hyperframes" "$@"
