# Catatan diskusi — video "Matahari Terbit dari Barat"
Unggah file ini (beserta zip proyek) di chat baru untuk melanjutkan.

## 1. Permintaan (2 Jan 2027)
- Repo gaya: https://github.com/petergpt/cpp-3d-styles
- 9:16, 1080x1920, 30 fps, 60 detik; 8 adegan @7,5 detik (225 frame)
- Distopia kiamat, POV kota Indonesia, sepia fajar, manusia dewasa kecil, hening, tanpa musik instrumen
- Satu gaya katalog per adegan, framing disusun ulang ke 9:16
- Ayat/hadis divisualkan (bukan papan tulisan); tanpa Allah, nabi, sahabat, malaikat, keluarga nabi
- Matahari tidak bertumpuk/tertutup gedung
- Jangan render MP4 penuh; kirim zip proyek deterministik per rentang frame
- Catat setiap poin diskusi di point.md

## 2. Narasi per adegan (sesuai permintaan)
1. Gimana jadinya kalau besok pagi matahari benar-benar terbit dari barat?
2. Jam 05.47. Kereta belum datang. Cahaya datang dari arah yang salah. Tidak ada yang berteriak. Kota cuma berhenti.
3. Kemarin matahari masih berjalan seperti biasa. Dan matahari berjalan di tempat peredarannya. (QS Ya-Sin 38)
4. Kiamat tidak terjadi hingga matahari terbit dari barat. Ketika manusia melihatnya, mereka beriman. (Bukhari-Muslim)
5. Ada yang menangis. Ada yang berlari. Ada yang baru mengangkat tangan untuk berdoa.
6. Tapi Allah sudah memperingatkan. Iman tidak bermanfaat lagi bagi yang belum beriman sebelum itu. (QS Al-An'am 158)
7. Apabila mata terbelalak, bulan hilang cahayanya, matahari dan bulan dikumpulkan. (QS Al-Qiyamah 7-9)
8. HP-ku akhirnya bunyi. Pulang ya, Nak. (dibalas "Bu..." lalu hitam)

## 3. Gaya terpilih
570, 190, 450, 567, 109, 94, 36, 568 (alasan di docs/GAYA.md)

## 4. Status
- Selesai: 8 file scene, subtitle, suara ambien sintetis, skrip render/gabung/verifikasi, README, zip
- Teruji: frame terpilih identik saat dirender ulang; matahari tidak tertutup gedung/atap di 1800 frame (adegan 6 tanpa matahari, adegan 7 hanya dicek di pusat matahari)
- Belum: render MP4 penuh, tinjauan gerak, suara narasi, uji Dockerfile, uji di mesin lain

## 5. Keputusan yang saya ambil (bisa diubah)
- Tambahan detail: "Panggilan tak terjawab (3) · 05.31", baterai 3%, sandal tertinggal
- Subtitle di atas, adegan 8 di bawah
- Figur manusia bergaya maneken tanpa detail wajah (adegan 8 profil sederhana)
- Teknik gaya ditulis ulang; hanya inti rasterizer disalin dari repo

## 6. Catatan isi untuk dipertimbangkan
- QS Al-Qiyamah 7-9 umumnya ditafsirkan sebagai peristiwa hari kiamat itu sendiri, bukan pagi saat matahari terbit dari barat
- QS Al-An'am 158 juga menyebut "atau belum berbuat kebajikan dengan imannya" (tidak ada di narasi)
- Sebaiknya cek ulang terjemahan ke mushaf/ahli sebelum tayang

## 7. Langkah berikut
Render satu shard di mesin Anda, tonton geraknya, beri catatan per nomor adegan.

## 8. Permintaan lanjutan (2 Jan 2027)
Tambah: PBR texture, ambient occlusion, subsurface scattering, screen space reflection,
atmospheric scattering, tone mapping, depth of field, color grading.
Status: SELESAI
- Delapan efek dipasang di semua adegan (src/common/fx.hpp, lens.hpp, studio.hpp)
- Penyesuaian per adegan: genangan mati di adegan 7 & 8; adegan 8 memakai cahaya layar HP, tanpa atmosfer
- Tone mapping ACES, eksposur 0.76; grading sepia + bayangan sedikit dingin, sorot hangat
- Perbandingan tanpa efek: opsi --no-fx
- Hash acuan diperbarui (docs/hash_acuan.txt), hash lama tidak berlaku
- Diuji: frame diam + tools/verify.sh
- Belum: render MP4 penuh, tinjauan gerak (cek kedip tekstur/pantulan/AO), narasi suara, uji Dockerfile

## 9. Langkah berikut
Render satu shard (mis. tools/render_shard.sh 900 1124), tonton, beri catatan per nomor adegan.
Catatan isi di bagian 6 (QS Al-Qiyamah 7-9 dan Al-An'am 158) masih perlu diputuskan.

Render: workflow diperbaiki (bash), voice Arief + SFX dimix lokal, subtitle dibakar di gabung.
