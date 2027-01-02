#!/usr/bin/env bash
# Semua 8 shard; JOBS=4 untuk empat proses sekaligus (perlu ~1 GB RAM per proses).
set -euo pipefail
cd "$(dirname "$0")/.."
tools/build.sh
rm -rf out/shards
seq 0 225 1575 | xargs -P "${JOBS:-1}" -I{} sh -c 'tools/render_shard.sh {} $(( {} + 224 ))'
tools/assemble.sh
