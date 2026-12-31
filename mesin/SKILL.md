---
name: "stickman-dunia-3d"
description: "STICKMAN 2D DI DUNIA 3D: turns an ElevenLabs voice-over (MP3/WAV) + its script into an animated short where original round-head 2D stickmen (always 2D) walk, swim, drive, fight, carry each other and run machines inside textured, blur-free 3D worlds with a moving 3D camera and word-pop subtitles timed from the audio. Library: 114 worlds (home, school, hospital, temples, mall, road, zoo, racetrack, Arctic; fantasy, horror, history, cowboy, Asia, dinosaurs, sci-fi), 1009 3D objects, 105 cast, 138 motions, 2D extras and crowds, 40 SFX. From topic + script it works out the SFX needed, shows the ElevenLabs credit cost and generates only after approval. 9:16, 16:9 or both. Always renders a 10-second preview and waits for approval before the full render, then thumbnail JPG and captions for Shorts, TikTok, IG and FB Reels. Use for 'stickman dunia 3d', 'karakter 2D di dunia 3D', '2D character in 3D world', gaya stik, or adding worlds, objects or SFX to this library."
---

# Stickman 2D di dunia 3D

Tokoh kertas 2D yang hidup di dunia 3D sungguhan, dari kampung, sekolah, dan bandara sampai pasar malam, kerajaan, rumah hantu, zaman dinosaurus, bawah laut, dan luar angkasa. Semua lewat satu perintah: `node sd.mjs <perintah>` (`node sd.mjs bantuan`).

## Aturan tetap

- **Tokoh selalu 2D.** Jangan pernah membuatnya jadi model 3D. Desain `utama`, `penjelajah`, dan `penjual` di `database/characters_2d/pemeran.js` adalah acuan permanen: jangan diubah. Rambut harus rapi. Pemeran baru boleh ditambah dengan garis dan proporsi yang sama. Orang di latar (penonton, kerumunan) juga gambar 2D, bukan manekin.
- **Dunia 3D bertekstur, bukan low poly.** Aset baru harus sekelas dunia `kota_tua`: sudut tumpul, material bertekstur, detail kecil yang masuk akal.
- **Seluruh gambar tajam, tanpa blur.** Lingkungan harus ter-render utuh sampai ke latar: tidak ada kedalaman fokus, kabut penutup, atau pendar yang membuat latar kabur. Itu bawaan mesin; `"fokus": "sinematik"` hanya kalau pengguna memintanya. Karena latar terlihat jelas, jauhkan papan bertulisan dari belakang angka dan wajah.
- **Timestamp dari audio dulu, baru gambar.** Sebelum preview atau render apa pun, ukur waktu tiap kata dari VO dan pisahkan kata naskah dari bunyi tag ElevenLabs (tawa, helaan napas). Hanya kata naskah yang jadi subtitle. Baca `references/timestamp.md`.
- **Kamera dan tokoh hidup.** Kamera campur ikut cerita: heboh di momen lucu, meluncur saat pindah tempat, tenang di momen haru. `maju` pelan di semua bidikan terasa diam bagi penonton, dan tokoh yang cuma berdiri juga. Baca `references/kamera.md`; `periksa` menandai bidikan yang terasa diam.
- **Tanpa watermark.** Skill ini umum: jangan menaruh nama channel, merek, atau nama tokoh di kaos, papan, layar, maupun sudut video. Watermark hanya ada kalau pengguna memberi instruksi khusus untuk proyek itu.
- **Kredit ElevenLabs hanya terpakai setelah pengguna setuju.** Tunjukkan harga tiap bunyi, total, dan sisa kredit dulu. Tanpa jawaban tegas, tidak ada yang digenerate.
- **Preview 10 detik wajib, lalu berhenti.** Kirim MP4-nya, tunggu persetujuan tegas. Diam, "hmm", atau pertanyaan bukan persetujuan. `render` menolak jalan tanpa izin, dan izin gugur kalau bagian yang dilihat pengguna berubah. Jangan mengarang kutipan persetujuan.
- **Zona aman 3:4 hanya untuk thumbnail**, tidak untuk video.
- **Jujur.** Jangan menyebut berkas, suara, atau aset selesai sebelum berkasnya ada dan lulus pemeriksaan.
- Bicara ke pengguna dengan bahasa Indonesia santai dan singkat, tanpa istilah teknis.

## Kebutuhan

Node.js 18+, Python 3 (numpy, onnxruntime, sherpa-onnx; dipasang otomatis oleh `pasang.sh`), ffmpeg, Chrome atau Chromium, dan internet saat pertama kali dipakai (paket npm serta model pengukur waktu kata dari github.com). Konektor ElevenLabs hanya perlu kalau pengguna ingin membuat bunyi baru; 40 bunyi bawaan bisa langsung dipakai. Kalau salah satu tidak ada, `pasang.sh` menyebutkannya; sampaikan ke pengguna apa adanya.

## Mulai

```bash
bash <folder skill>/pasang.sh      # menyalin ke ~/stickman-dunia-3d (bisa ditulis) + memasang paket
cd ~/stickman-dunia-3d
```

Bekerja di salinan itu, karena folder skill terpasang hanya-baca dan database perlu bisa bertambah.

## Alur produksi

**1. Masukan.** Yang dibutuhkan: VO, naskah persisnya, rasio, dan catatan khusus. Rasio **selalu ditanyakan di awal** kalau belum disebut (9:16, 16:9, atau dua-duanya). Jangan menawarkan watermark atau merek; kalau pengguna memberi instruksi watermark untuk proyek itu, ikuti persis.

```bash
node sd.mjs baru ~/proyek/judul --rasio 9:16      # atau 16:9 / dua
# taruh vo.mp3 dan naskah.txt di folder itu
node sd.mjs dengar ~/proyek/judul                 # yang benar-benar terucap; betulkan naskah kalau beda
node sd.mjs selaras ~/proyek/judul                # ukur waktu tiap kata -> waktu.json + timestamp.txt
```

Baca `timestamp.txt` sebelum lanjut: baris `NASKAH` jadi subtitle, baris `TAG` hanya jadi bahan reaksi wajah (`"@tag"`).

**1b. SFX dari cerita, langsung saat naskah masuk.** Begitu topik dan naskah ada di chat (VO boleh menyusul), analisis kebutuhan bunyinya, cek harga resmi ElevenLabs, dan tunjukkan tabel kreditnya. Generate **hanya** setelah pengguna menjawab setuju pada tabel itu. Baca `references/sfx.md` dulu.

```bash
node sd.mjs sfx rencana ~/proyek/judul --topik "..."   # yang ada, yang perlu dibuat, yang opsional
node sd.mjs sfx tabel ~/proyek/judul                    # setelah harga dicatat: kirim ke pengguna, lalu tunggu
```

**2. Kenali kebutuhan.** `node sd.mjs analisa ~/proyek/judul/naskah.txt` memberi usulan dunia, objek, gerak, pemeran, dan SFX per kalimat, plus kata yang belum punya aset. Itu usulan dari pencocokan kata; keputusan adegan tetap milikmu. Lihat isinya lewat `cari`, `daftar`, `dunia <id>`, atau gambar di `database/previews/*.jpg`.

**3. Aset yang kurang.** Urutannya: cari → pakai ulang → ubah opsi/skala → baru buat. Aset baru ditulis di `<proyek>/aset/*.js` (baca `references/bikin-aset.md`), SFX baru lewat langkah 1b.

**4. Storyboard.** Tulis `proyek.json` (baca `references/adegan.md`, contoh lengkap di `templates/contoh-warung-bakso/` (dengan VO) dan `templates/contoh-di-kota-ini/` (40 adegan); `templates/contoh-enam-dunia/` = 6 dunia dalam 10 detik tanpa VO, cocok untuk menguji pemasangan). Pegangan sutradara:
- Gambar menceritakan isi kalimat, bukan sekadar orang berdiri bicara. Tiap adegan punya satu kejadian yang terlihat.
- Detik pertama langsung ada aksi atau ekspresi kuat. Ganti bidikan tiap 1–2 detik dengan gerak yang berbeda-beda (paralaks, bukan cuma zoom); campur lebar, sedang, dekat, detail, POV, balik bahu.
- Tokoh bergerak: masuk sambil jalan, menoleh, bereaksi. Jangan ada yang berdiri diam sepanjang adegan. Benda yang di dunia nyata bergerak (bendera, api, kincir, air, layar) juga harus bergerak; caranya di `references/bikin-aset.md`.
- Tempel aksi ke kata: `"@duduk"` = saat kata itu diucapkan. Reaksi wajah 0,1 detik sebelum kata.
- Tokoh menyentuh benda sungguhan: `ambil`, `duduk`, `beri`, `buka`, `pakai`.
- Kata kerja di naskah jadi gerak yang sama di layar (kejar, gendong, renang, mencangkul, mengoperasikan mesin), bukan tokoh berdiri sambil bicara. Tempat umum diberi `"figuran": 4`–`8` supaya tidak sepi. Baca `references/gerak.md`.
- Dua tokoh di 9:16: jarak ≤0,7 m atau ambil sudut serong supaya berdekatan di layar, dengan `"pinggir": 0.6`.

**5. Periksa.**

```bash
node sd.mjs periksa ~/proyek/judul     # rujukan, tabrakan, aksi yang tak sempat jalan
node sd.mjs lembar ~/proyek/judul      # lihat hasil/lembar-9x16.jpg dengan mata sendiri
node sd.mjs diam ~/proyek/judul 2.4    # frame ukuran penuh yang meragukan
```

Lihat lembarnya betul-betul: kepala terpotong, benda menutupi wajah, tangan tidak sampai, tokoh kekecilan, subtitle menimpa hal penting. Perbaiki dulu; murah sebelum render.

**6. Preview.** `node sd.mjs preview ~/proyek/judul` → `hasil/preview-*.mp4` (±5 menit di 2 inti CPU). Suara di MP4 diukur ulang otomatis dan harus lulus cek sinkron. Untuk VO lebih dari 30 detik, buat juga `node sd.mjs sinkron ~/proyek/judul` (video utuh ukuran kecil) supaya subtitle seluruh video bisa dicek sebelum disetujui. Kirim bersama `timestamp.txt`, minta **APPROVE / REVISI / TOLAK**, lalu berhenti. Ada revisi: ubah adegannya, preview lagi, tunggu lagi.

**7. Render penuh**, hanya setelah disetujui:

```bash
node sd.mjs setuju ~/proyek/judul "<kata persis pengguna>"
node sd.mjs render ~/proyek/judul        # potongan preview dipakai ulang; ada QC di akhir
```

Perkiraan: ±0,6–0,9 detik per frame dengan 2 proses, jadi video 60 detik sekitar 20–27 menit. Jalankan di latar kalau lebih dari 9 menit; kalau terputus, jalankan lagi, potongan yang sudah jadi tidak diulang.

**8. Thumbnail.** Isi `thumbnail` di `proyek.json`, `node sd.mjs thumbnail ...`, lalu lihat hasilnya dan `.kerja/thumbnail-zona.jpg`. Judul 2–5 kata, satu ekspresi kuat, satu benda kunci, sesuai isi video.

**9. Paket posting.** Tulis `sosial.json` untuk 4 platform (bahasa mengikuti naskah, tagar relevan saja), `node sd.mjs sosial ...`. Tampilkan di chat dengan tiap bagian di blok terpisah supaya gampang disalin.

**10. Simpan aset baru.** Kalau proyek ini membuat aset, SFX, atau gerak baru:

```bash
node sd.mjs simpan ~/proyek/judul        # masuk database + metadata + gambar pratinjau
node sd.mjs uji --cepat
node sd.mjs kemas --keluar ~/proyek      # berkas .skill berisi database terbaru
```

Kirim berkas `.skill` itu. Skill tidak bisa memperbarui dirinya sendiri: aset baru baru ikut ke chat berikutnya kalau pengguna memasang ulang berkas tersebut. Katakan ini apa adanya.

## Berkas rujukan

| Baca | Saat |
|---|---|
| `references/adegan.md` | menulis `proyek.json`: aksi, kamera, cahaya, cuaca, dialog, SFX, thumbnail |
| `references/tempat.md` | cerita sehari-hari dan tempat umum: sekolah, rumah sakit, tempat ibadah, polisi, bandara, toko, pabrik, peternakan, alam, pasar malam, sirkus, kebun binatang |
| `references/gerak.md` | ada aksi fisik, dua tokoh saling menyentuh, naik lift/eskalator/tangga, memakai mesin, nyetir forklift, lalu lintas dan menyeberang, olahraga, atau tempat harus ramai (figuran) |
| `references/cerita.md` | naskah fantasi, horor, sejarah, bajak laut, koboi, Jepang, Tiongkok, Timur Tengah, dinosaurus, kota hancur, atau masa depan: dunia, tokoh, tunggangan, senjata, cahaya |
| `references/kamera.md` | menyusun kamera: orbit, zoom sentak, sapuan, luncuran; atau video dibilang statis |
| `references/timestamp.md` | mengunci waktu VO, membedakan naskah dan tag, atau subtitle dibilang tidak pas |
| `references/bikin-aset.md` | membuat objek, dunia, gerak, cara pegang, atau pemeran baru |
| `references/sfx.md` | begitu topik dan naskah masuk: analisis bunyi, harga kredit, persetujuan, generate |
| `documentation/arsitektur.md` | mengubah mesin, menelusuri masalah render, melihat yang belum ada |

## Kalau ada masalah

- *paket belum terpasang* → jalankan `pasang.sh`. *Chrome tidak ketemu* → `CHROME=/path/chrome node sd.mjs ...`.
- *tidak ada jalan ke ...* → titik tujuan di dalam benda; lihat `node sd.mjs dunia <id>` dan geser ±0,3 m.
- *kata "..." tidak diucapkan* → pesan galat menampilkan kata yang tersedia di adegan itu.
- Waktu kata meleset → jalankan `dengar`, samakan naskah.txt dengan yang terucap, lalu `selaras` lagi. Angka boleh ditulis sebagai angka.
- Unduhan ElevenLabs ditolak jaringan → minta pengguna mengizinkan domain `elevenlabsusercontent.com` di Settings → Capabilities.
