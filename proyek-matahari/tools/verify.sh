#!/usr/bin/env bash
# 1) frame sama = byte sama (dirender terpisah vs berurutan)
# 2) matahari tidak tertutup gedung di semua frame (resolusi periksa 270x480)
set -euo pipefail
cd "$(dirname "$0")/.."
tools/build.sh >/dev/null
for f in 100 300 600 800 1000 1250 1500 1700; do
  a=$(build/render --start $f --end $f --ss 1 --width 270 --height 480 | sha256sum)
  b=$(build/render --start $((f-1)) --end $f --ss 1 --width 270 --height 480 | tail -c $((270*480*3)) | sha256sum)
  [ "$a" = "$b" ] && echo "frame $f identik" || { echo "BEDA pada frame $f"; exit 1; }
done
build/render --start 0 --end 1799 --width 270 --height 480 --ss 1 --check
