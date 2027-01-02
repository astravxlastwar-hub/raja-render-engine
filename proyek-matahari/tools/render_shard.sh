#!/usr/bin/env bash
# tools/render_shard.sh AWAL AKHIR   (inklusif, 0..1799) -> out/shards/AWAL_AKHIR.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
A=$1; B=$2
mkdir -p out/shards
[ -x build/render ] || tools/build.sh
name=$(printf "%04d_%04d" "$A" "$B")
build/render --start "$A" --end "$B" --ss "${SS:-2}" |
  ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i - \
    -c:v libx264 -preset medium -crf 14 -pix_fmt yuv420p "out/shards/$name.tmp.mp4"
mv "out/shards/$name.tmp.mp4" "out/shards/$name.mp4"
echo "selesai $name"
