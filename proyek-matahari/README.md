# Matahari Terbit dari Barat — 60 detik, 1080x1920, 30 fps

Proyek C++20 tanpa dependensi pustaka. Gambar dihitung di CPU.

## Kebutuhan
g++ 13+ (atau clang++ lewat `CXX=`), ffmpeg dengan libx264 dan libass, Python 3.9+.
RAM sekitar 1 GB per proses render. Windows: pakai WSL.
Pillow hanya perlu bila ingin membuat ulang tekstur HP.

## Render
    tools/build.sh
    tools/verify.sh              # determinisme + posisi matahari
    tools/still.sh 160 1765      # cek satu frame ukuran penuh
    JOBS=4 tools/render_all.sh   # semua shard + gabung -> out/final.mp4

## Per rentang frame (boleh di mesin berbeda)
    tools/render_shard.sh 0 224
    tools/render_shard.sh 225 449
    tools/render_shard.sh 450 674
    tools/render_shard.sh 675 899
    tools/render_shard.sh 900 1124
    tools/render_shard.sh 1125 1349
    tools/render_shard.sh 1350 1574
    tools/render_shard.sh 1575 1799
Kumpulkan `out/shards/*.mp4` ke satu mesin, lalu `tools/assemble.sh`.
Rentang lain juga boleh asal menutup 0–1799 tanpa tumpang tindih.

Perintah mentah (RGB24 ke stdout):

    build/render --start 0 --end 224 | ffmpeg -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i - -c:v libx264 -crf 14 -pix_fmt yuv420p shard.mp4

Draf cepat: `SS=1 tools/render_shard.sh 0 224` (tepi lebih kasar, dan hasilnya
berbeda dari SS=2, jadi jangan dicampur).

## Determinisme
Tiap frame hanya bergantung pada nomor frame: tanpa jam, rand() global, atau
state antar-frame; semua noise berseed. Build tanpa fast-math, FMA, atau
-march=native. Sudah diuji di satu mesin (x86-64, g++ 13.3). Compiler, libm,
atau CPU lain bisa menggeser beberapa bit, jadi untuk render paralel pakai
image yang sama (`Dockerfile` disertakan, belum diuji). Acuan: `docs/hash_acuan.txt`:

    build/render --start 100 --end 100 | sha256sum

Yang dijamin identik adalah piksel RGB, bukan byte file MP4.

## Subtitle dan suara
- Timing diubah di `tools/make_subs.py` -> `subtitles/narasi.srt` dan `.ass`.
  `assemble.sh` membakar versi ASS.
- `tools/make_sound.py`: angin, udara kota, langkah, gemuruh, getar HP, lalu
  senyap saat layar hitam. Semua disintesis, tanpa instrumen.
- Narasi suara belum ada. Rekam per adegan ke `assets/vo/01.wav`…`08.wav`.

## Struktur
    src/engine/   rasterizer dari repo katalog (MIT)
    src/common/   kamera, langit, kota, figur, grading
    src/scenes/   satu file per adegan (s1 … s8)
    assets/       tekstur layar HP, font Gelasio (OFL)
    subtitles/    SRT dan ASS
    tools/        build, render, gabung, verifikasi
    docs/         daftar gaya, hash acuan

## Efek render (src/common/fx.hpp)
PBR prosedural + GGX, ambient occlusion, subsurface scattering, screen space
reflection, atmospheric scattering; depth of field dan tone mapping ACES di
`Stage::print`; color grading di `grade()`. Parameter per adegan ada di baris
`Fx FX; ...` tiap `src/scenes/s*.cpp`. Eksposur: angka `.76f` di `lens.hpp`.
Bandingkan tanpa efek: `build/render --start 180 --end 180 --no-fx --ppm DIR`.
Semua efek bersifat pendekatan di rasterizer CPU (bukan ray tracing penuh).
Perkiraan satu proses di mesin uji: 3–6 detik per frame 1080x1920.
