#!/usr/bin/env bash
# Siapkan skill di folder kerja yang bisa ditulis (folder skill terpasang biasanya hanya-baca), pasang paket, periksa alat.
set -e
command -v node >/dev/null || { echo "✗ Node.js belum ada (butuh versi 18+)"; exit 1; }; [ "$(node -p 'parseInt(process.versions.node)')" -ge 18 ] || { echo "✗ Node.js terlalu lama: $(node -v), butuh 18+"; exit 1; }
command -v python3 >/dev/null || { echo "✗ Python 3 belum ada"; exit 1; }
ASAL="$(cd "$(dirname "$0")" && pwd)"; TUJUAN="${SD_KERJA:-$HOME/stickman-dunia-3d}"
if [ "$ASAL" != "$TUJUAN" ] && [ "$1" != "--di-sini" ]; then
  if [ -f "$TUJUAN/SKILL.md" ]; then echo "memakai salinan kerja yang sudah ada: $TUJUAN"; else mkdir -p "$TUJUAN"; cp -r "$ASAL/." "$TUJUAN/"; chmod -R u+w "$TUJUAN"; echo "disalin ke $TUJUAN"; fi
else TUJUAN="$ASAL"; fi
cd "$TUJUAN"; [ -d node_modules/three ] && [ -d node_modules/esbuild ] || npm install --no-audit --no-fund --loglevel=error
command -v ffmpeg >/dev/null || { echo "✗ ffmpeg belum ada"; exit 1; }
for m in numpy onnxruntime sherpa_onnx; do python3 -c "import $m" 2>/dev/null || python3 -m pip install --break-system-packages -q "${m//_/-}" || python3 -m pip install -q "${m//_/-}" || echo "! paket $m gagal dipasang; tanpa itu timestamp VO tidak bisa diukur"; done
C="${CHROME:-}"; for p in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" /usr/bin/google-chrome /usr/bin/chromium /usr/bin/chromium-browser /opt/pw-browsers/chromium; do [ -z "$C" ] && [ -e "$p" ] && C="$p"; done
[ -n "$C" ] || { echo "Chrome tidak ditemukan, mencoba memasang..."; npx playwright-core install chromium-headless-shell || { echo "✗ pasang Chrome manual lalu set CHROME=/path/chrome"; exit 1; }; }
echo "✓ siap: $TUJUAN"; node sd.mjs daftar
