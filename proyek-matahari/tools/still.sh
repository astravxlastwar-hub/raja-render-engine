#!/usr/bin/env bash
# tools/still.sh FRAME [FRAME...]  -> out/stills/frame_XXXX.ppm (ukuran penuh)
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p out/stills
for f in "$@"; do build/render --start "$f" --end "$f" --ppm out/stills; done
