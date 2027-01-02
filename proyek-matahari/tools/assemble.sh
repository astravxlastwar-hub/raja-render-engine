#!/usr/bin/env bash
# Gabungkan shard, bakar subtitle, pasang suara -> out/final.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
: > out/list.txt
next=0
for f in out/shards/[0-9]*_[0-9]*.mp4; do
  n=$(basename "$f" .mp4); a=$((10#${n%_*})); b=$((10#${n#*_}))
  [ "$a" -eq "$next" ] || { echo "celah/tumpang tindih: diharapkan $next, ada $a"; exit 1; }
  next=$((b + 1)); echo "file 'shards/$n.mp4'" >> out/list.txt
done
[ "$next" -eq 1800 ] || { echo "baru $next dari 1800 frame"; exit 1; }
python3 tools/make_subs.py
python3 tools/make_sound.py
ffmpeg -v error -y -f concat -safe 0 -i out/list.txt -i out/suara.wav \
  -vf "ass=subtitles/narasi.ass:fontsdir=assets" \
  -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k \
  -t 60 -movflags +faststart out/final.mp4
echo "out/final.mp4"
