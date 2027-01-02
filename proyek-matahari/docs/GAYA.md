# Gaya katalog yang dipakai (petergpt/cpp-3d-styles, commit 21d98c1)

| Adegan | Frame | No. | Nama gaya | Alasan | Bingkai 9:16 |
|---|---|---|---|---|---|
| 1 JPO | 0–224 | 570 | Long-lens aerial perspective | Kota memudar berlapis; matahari fajar tetap bersih di celah | Kamera di balik bahu, lantai JPO jadi garis tuntun ke atas, matahari di sepertiga tengah-atas |
| 2 Kota berhenti | 225–449 | 190 | Brutalism | Beton raksasa membuat manusia terasa kecil; diam dan berat | Ngarai jalan vertikal, rel layang kosong melintang, jam 05.47 |
| 3 Ya-Sin 38 | 450–674 | 450 | A lake keeps the stars | Paparan panjang mengubah "peredaran" jadi lintasan yang terlihat | 80% langit, busur menjulang setinggi layar, pantulan di atap basah |
| 4 Hadis | 675–899 | 567 | Epic moonlit silhouette | Satu piringan raksasa di belakang siluet; khidmat | Bulan diganti matahari; kerumunan bertumpuk di sepertiga bawah |
| 5 Panik & doa | 900–1124 | 109 | Rubbed charcoal | Pose lama yang tergosok membuat lari dan tangis terasa rapuh | Tiga aksi disusun menurut kedalaman, bukan menyamping |
| 6 Al-An'am 158 | 1125–1349 | 94 | Load-bearing sunbeams | Cahaya menjadi benda yang bisa menutup | Gerbang setinggi layar, celah tegak di tengah |
| 7 Al-Qiyamah 7–9 | 1350–1574 | 36 | Moonlit mezzotint | Butiran pelat cetak memberi rasa gambar lama, bukan fiksi ilmiah | Matahari dan bulan bertumpuk secara vertikal |
| 8 HP | 1575–1799 | 568 | Single practical lighting | Layar HP satu-satunya cahaya; dunia luar hilang | Wajah profil di atas, layar HP di bawah, hitam mulai frame 1773 |

## Seberapa dekat dengan aslinya
`src/engine/scene.hpp` dan `lens.hpp` disalin utuh dari studi #570 (lisensi MIT,
lihat `LICENSE-cpp-3d-styles`). Kode adegan ditulis baru dengan meniru
**teknik** tiap resep; bukan porting kode asli kedelapan studi, jadi tampilannya
tidak akan sama persis dengan klip di katalog. Resep asli:
`python3 styles.py show <nomor>` di repo.
