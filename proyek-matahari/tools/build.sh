#!/usr/bin/env bash
# Kompilasi tanpa fast-math, tanpa FMA otomatis, tanpa -march=native.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p build
CXX="${CXX:-g++}"
"$CXX" -std=c++20 -O3 -fno-fast-math -ffp-contract=off -o build/render \
  src/main.cpp src/scenes/s[1-8]_*.cpp
echo "build/render siap"
