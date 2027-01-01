// Episode 3 Bali in the Details "The Shortcut" — aset proyek saja.
// Motor/mobil/truk/sawah/kafe/vila/kerbau/canang/penjor pakai ulang database.
// Yang dibuat di sini: papan peta HP raksasa (15/45 min), papan selancar,
// detail prosedural jalan sempit, dunia Canggu sekarang + jalur petani dulu.
export default ({ aset, dunia, PEGANG, SKALA, campur }) => {
  const K = (id, m, f) => aset(id, { lantai: 0, aoJauh: .2, pegangY: .04, ...m }, f);

  // ---- papan peta HP raksasa: layar peta + rute + angka menit besar ----
  aset('papan_waktu', { n: 'Papan peta waktu', k: 'jalan/papan', tag: 'peta map hp waktu menit shortcut 15 45 phone route',
    o: { teks: '15 min', warna: '#1e9a5a', sub: 'shortcut' },
    tab: [[0, 0, .9, .3, 1.9]], titik: { depan: [0, 0, 1.0, 180] } }, (k, o) => {
    k.tabung(0, .42, -.06, .035, .035, .84, 'besi', '#3a3f45', { n: 12 });
    k.kotak(0, .035, -.02, .62, .07, .42, 'plastik', '#2a2a30', { r: .02 });
    k.kotak(0, 1.42, 0, .98, 1.28, .07, 'plastik', '#1e2126', { r: .07, g: .08 });
    k.kotak(0, 1.42, .028, .88, 1.18, .03, 'kaca', '#eef6ee', { r: .045, em: .55 });
    k.papanNama(0, 1.42, .052, .84, 1.14, (x, W, H) => {
      x.fillStyle = '#eef6ee'; x.fillRect(0, 0, W, H);
      // petak sawah di peta
      x.fillStyle = '#bfe3b0';
      for (const [px, py, pw, ph] of [[8, 8, W * .34, H * .2], [W * .62, 14, W * .3, H * .16], [12, H * .58, W * .28, H * .18], [W * .66, H * .62, W * .26, H * .2]])
        x.fillRect(px, py, pw, ph);
      x.strokeStyle = '#ffffff'; x.lineWidth = H * .045; x.lineCap = 'round';
      x.beginPath(); x.moveTo(-6, H * .4); x.lineTo(W + 6, H * .34); x.stroke();
      x.beginPath(); x.moveTo(W * .45, -6); x.lineTo(W * .52, H + 6); x.stroke();
      // rute shortcut putus-putus
      x.strokeStyle = o.warna; x.lineWidth = H * .035; x.setLineDash([H * .045, H * .032]);
      x.beginPath(); x.moveTo(W * .14, H * .82); x.quadraticCurveTo(W * .3, H * .45, W * .55, H * .42);
      x.quadraticCurveTo(W * .78, H * .4, W * .84, H * .16); x.stroke(); x.setLineDash([]);
      // pin tujuan + titik awal
      x.fillStyle = '#d8322a'; x.beginPath(); x.arc(W * .84, H * .14, H * .055, 0, 7); x.fill();
      x.beginPath(); x.moveTo(W * .84 - H * .04, H * .17); x.lineTo(W * .84 + H * .04, H * .17); x.lineTo(W * .84, H * .26); x.fill();
      x.fillStyle = '#ffffff'; x.beginPath(); x.arc(W * .84, H * .14, H * .024, 0, 7); x.fill();
      x.fillStyle = '#2f7fd0'; x.beginPath(); x.arc(W * .14, H * .82, H * .04, 0, 7); x.fill();
      x.strokeStyle = '#ffffff'; x.lineWidth = H * .012; x.stroke();
      // pita angka besar di bawah
      x.fillStyle = o.warna; x.fillRect(0, H * .7, W, H * .3);
      x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = `800 ${H * .17}px BalooDua`; x.fillText(o.teks, W / 2, H * .815);
      x.font = `700 ${H * .055}px BalooDua`; x.fillText(o.sub, W / 2, H * .935);
    }, { em: .65, key: 'papan-waktu-' + o.teks + o.warna + o.sub });
  });

  // ---- papan selancar (dipegang surfer di motor) ----
  K('papan_selancar', { n: 'Papan selancar', k: 'benda/surf', tag: 'papan selancar surfboard surfer ombak beach' }, (k) => {
    k.bentuk(0, 0, -.024, [[-.15, -.82], [.15, -.82], [.19, -.25], [.15, .42], [.07, .78], [0, .95], [-.07, .78], [-.15, .42], [-.19, -.25]], .048, 'plastik', '#f2f0e6', { r: .02, g: .1 });
    k.siku(0, .08, .028, .09, 1.5, .012, 'plastik', '#e86a3a');
    k.siku(-.105, .02, .026, .045, 1.34, .01, 'plastik', '#2f9a8a');
    k.siku(.105, .02, .026, .045, 1.34, .01, 'plastik', '#2f9a8a');
    k.bola(0, .62, .03, [.055, .075, .014], 'plastik', '#f2c93a', { n: 14 });
    k.siku(0, .08, -.028, .09, 1.5, .012, 'plastik', '#e86a3a');
    k.siku(-.105, .02, -.026, .045, 1.34, .01, 'plastik', '#2f9a8a');
    k.siku(.105, .02, -.026, .045, 1.34, .01, 'plastik', '#2f9a8a');
    k.bola(0, .62, -.03, [.055, .075, .014], 'plastik', '#f2c93a', { n: 14 });
    k.bentuk(0, -.86, -.05, [[-.012, 0], [.05, -.02], [.03, -.14], [-.012, -.1]], .024, 'plastik', '#2a2a30');
  });
  PEGANG.papan_selancar = { klip: 'pegang', pos: [0, -.32, .06] };
  SKALA.papan_selancar = 1.0;

  // ---- detail prosedural jalan sempit: retak, tambalan, garis tepi aus, kerikil ----
  aset('detail_canggu', { n: 'Detail prosedural Canggu', k: 'jalan/detail', tag: 'detail canggu aspal retak kerikil paving procedural', tab: [],
    uap: [[-4.0, .3, -1.55, .016, .55, '#e8e2d4'], [4.2, .3, -1.6, .016, .5, '#e8e2d4']] }, (k) => {
    const R = (a, b) => k.rr(a, b);
    // lempeng trotoar belakang tidak seragam
    for (let ix = 0; ix < 26; ix++) for (let iz = 0; iz < 2; iz++) {
      if (k.r() < .2) continue;
      k.siku(-10 + ix * .8 + R(-.02, .02), .004 + k.r() * .004, -2.28 + iz * .62, .78, .008, .6, 'paving',
        campur('#c9bda6', k.r() < .5 ? '#a89a82' : '#e2d4ba', k.r() * .55), { ry: R(-.012, .012) });
    }
    // garis tepi jalan putih aus + garis tengah putus-putus pudar
    for (let x = -11; x < 11; x += .9) {
      if (k.r() < .25) continue;
      k.siku(x, .006, -1.02, .78, .006, .09, 'polos', campur('#e8e4da', '#9a968c', k.r() * .7));
      k.siku(x + .45, .006, 1.02, .78, .006, .09, 'polos', campur('#e8e4da', '#9a968c', k.r() * .7));
      if (k.r() < .45) continue;
      k.siku(x, .006, 0, .55, .006, .08, 'polos', campur('#f2c93a', '#a88a3a', k.r() * .6));
    }
    // tambalan aspal + retak berbelok
    for (let i = 0; i < 16; i++)
      k.siku(R(-10, 10), .004, R(-.95, .95), R(.5, 1.3), .007, R(.35, .8), 'aspal',
        campur('#3c3d42', '#5c5d62', k.r()), { ry: R(-.2, .2) });
    for (let i = 0; i < 14; i++) { let x = R(-10, 9), z = R(-.9, .9), a = R(0, 6.3);
      for (let j = 0; j < 4; j++) { const L = R(.22, .45);
        k.siku(x + Math.cos(a) * L / 2, .005, z + Math.sin(a) * L / 2, L, .007, .024, 'aspal', '#2e2f34', { ry: -a });
        x += Math.cos(a) * L; z += Math.sin(a) * L; a += R(-.7, .7); } }
    // kerikil + tanah tercecer di bahu depan
    for (let i = 0; i < 150; i++) { const asp = i < 90;
      k.bola(R(-11, 11), .012, asp ? R(-1.05, 1.05) : R(1.2, 2.5), [R(.018, .05), R(.01, .022), R(.018, .045)],
        'batu', campur('#8a8c90', '#55565e', k.r()), { n: 7, m: 5, ry: R(0, 3) }); }
    for (let i = 0; i < 26; i++)
      k.bola(R(-10, 10), .01, R(1.18, 1.7), [R(.14, .34), .014, R(.08, .18)], 'tanah',
        campur('#9a7a52', '#6f5638', k.r()), { n: 9, m: 5, ry: R(0, 3) });
    // kelopak kamboja jatuh dekat canang + rumput liar tepi jalan
    for (let i = 0; i < 44; i++) { const s = i % 2 ? 1 : -1;
      k.bola(s * R(3.4, 4.8), .014, R(-1.9, -1.25), [R(.04, .065), .013, R(.03, .05)], 'kertas',
        ['#ffffff', '#ffe0ea', '#fff3b0'][i % 3], { n: 8, m: 5, ry: R(0, 3) }); }
    for (let i = 0; i < 60; i++) { const s = i % 2 ? 1 : -1;
      k.kerucut(R(-11, 11), .07, s > 0 ? R(1.18, 1.45) : R(-1.45, -1.2), R(.035, .07), R(.12, .22), 6, 'daun',
        campur('#5f9a3f', '#8fbf4f', k.r())); }
  });

  // ---- dunia Canggu sekarang: jalan sempit 2,3 m, kafe+vila, sawah dua sisi ----
  dunia('canggu', { n: 'Jalan shortcut Canggu', tag: 'canggu bali shortcut jalan sempit macet motor sawah kafe vila sunset traffic narrow road',
    cahaya: 'sore', batas: [-8, -2.6, 8, 3.4], sfx: [], langkah: 'langkah_keras', bayang: 15,
    dasar: { mat: 'rumput', warna: '#7fae56' },
    lantai: [
      { mat: 'paving', area: [-17, -2.55, 17, -1.15], warna: '#c9bda6' },
      { mat: 'aspal', area: [-17, -1.15, 17, 1.15], warna: '#4c4d52' },
      { mat: 'tanah', area: [-17, 1.15, 17, 2.65], warna: '#9a8a68' },
    ],
    isi: [
      // sawah jauh belakang + depan (hijau, langit emas dari efek)
      ['petak_sawah', -6.2, -8.4, 0, { L: 11, D: 5.5 }, 'sawah1'],
      ['petak_sawah', 5.6, -8.8, 0, { L: 12, D: 6 }, 'sawah2'],
      ['petak_sawah', -6.6, 5.8, 0, { L: 11, D: 5 }, 'sawah3'],
      ['petak_sawah', 6.9, 6.1, 0, { L: 11, D: 5.4 }, 'sawah4'],
      ['gunung', -15, -58, 0, { jauh: 1, L: 52, H: 18 }],
      // bangunan belakang jalan: kafe, vila, warung
      ['kafe', -4.7, -2.75, 0, { nama: 'KOPI CANGGU', warna: '#2f6f5a', aksen: '#e8a04a' }, 'kafe1'],
      ['rumah_modern', 4.9, -3.15, 0, { warna: '#f6f1e6', aksen: '#8a5a3a', L: 6.4 }, 'villa1'],
      ['rumah_modern', -10.2, -3.4, 6, { warna: '#efe6d8', aksen: '#5a7a8a', L: 5.6 }, 'villa2'],
      ['kafe', 10.4, -2.95, -6, { nama: 'WARUNG SUNSET', warna: '#b85a3a', aksen: '#f2c93a' }, 'kafe2'],
      ['meja_kafe', -3.3, -1.95, 0, {}, 'mejakafe1'],
      ['meja_kafe', -6.0, -1.95, 25, {}, 'mejakafe2'],
      // truk pasir parkir makan separuh jalan kanan + kerucut + kardus proyek
      ['truk_pasir', 7.4, -0.72, 90, { warna: '#c9511f' }, 'truk1'],
      ['kerucut_lalin', 5.0, 0.82, 0, {}, 'cone1'],
      ['kerucut_lalin', 9.7, 0.78, 0, {}, 'cone2'],
      ['kardus', 6.1, -2.0, 15, { y: .13, s: 1.5 }],
      ['kardus', 6.65, -1.95, -10, { y: .13, s: 1.2 }],
      // dua mobil cerita (digerakkan per adegan lewat gerak)
      ['mobil', -6.6, -0.18, 90, { warna: '#2f7fd0' }, 'mobil1'],
      ['mobil', 6.8, -0.18, -90, { warna: '#e8e4da' }, 'mobil2'],
      // motor cerita: hero + lima pengendara lain (digerakkan per adegan)
      ['motor', 0, 0.62, 90, { warna: '#c4262b' }, 'motorku'],
      ['motor', -2.7, 0.62, 90, { warna: '#1e9a8a' }, 'motor2'],
      ['motor', 2.9, -0.62, -90, { warna: '#f2b02e' }, 'motor3'],
      ['motor', -4.7, -0.62, -90, { warna: '#1e9a5a' }, 'motor4'],
      ['motor', 4.5, 0.62, 90, { warna: '#7a4a9a' }, 'motor5'],
      ['motor', -1.5, -0.62, -90, { warna: '#e86a3a' }, 'motor6'],
      // motor matic parkir berderet di bahu depan + depan kafe
      ['motor_matic', -4.4, 2.45, 168, { warna: '#c4262b' }],
      ['motor_matic', -3.5, 2.55, 183, { warna: '#e8e4da' }],
      ['motor_matic', 4.8, 2.5, 175, { warna: '#2f7fd0' }],
      ['motor_matic', -7.0, -1.8, 95, { warna: '#2a2a30' }],
      // Bali di tepi jalan: penjor, umbul, canang, kamboja
      ['penjor', 2.95, -2.55, 0, { arah2: -1 }, 'penjor1'],
      ['umbul_umbul', -2.7, -2.6, 0, { warna: '#f2c93a', warna2: '#ffffff' }],
      ['umbul_umbul', 8.6, -2.6, 180, { warna: '#ffffff', warna2: '#c8322e' }],
      ['canang', -4.0, -1.55, 15, { s: 1.35 }, 'canang1'],
      ['canang', 4.2, -1.6, 30, { s: 1.25 }, 'canang2'],
      ['canang', 0.45, -1.52, 0, { s: 1.2 }, 'canang3'],
      ['pohon_kamboja', -1.85, -2.35, 0, { s: 1.0 }, 'kamboja1'],
      ['pohon_kamboja', 2.25, -2.4, 40, { s: .92, warna: '#ffe0ea' }, 'kamboja2'],
      ['pohon_kelapa', -8.7, -2.3, 20, { s: 1.15 }],
      ['pohon_kelapa', 9.0, -2.5, 70, { s: 1.25 }],
      ['pohon_kelapa', -11.5, 3.0, 40, { s: 1.2 }],
      ['pohon_kelapa', 11.8, 3.4, 90, { s: 1.3 }],
      ['pohon_kelapa', -2.2, -6.8, 10, { s: 1.1 }],
      ['pohon_kelapa', 1.8, -7.2, 60, { s: 1.0 }],
      ['tiang_listrik', -8.9, -2.05, 90, { kabel: 12 }],
      ['tiang_listrik', 8.9, -2.05, 90, { kabel: 12 }],
      ['semak_bulat', -5.9, 2.25, 0, { s: .68 }],
      ['semak_bulat', 6.2, 2.3, 30, { s: .72 }],
      ['semak', -7.4, 2.3, 0, { s: .8 }],
      ['rumpun', -8.2, 2.3, 0, { s: 1.1 }],
      ['rumpun', 8.4, 2.35, 40, { s: 1.0 }],
      ['detail_canggu', 0, 0, 0, {}, 'detail1'],
      ['tong_sampah', -2.0, -1.95, 0],
    ],
    titik: { tengah: [0, 0, 0], kiri: [-3.6, 0, 90], kanan: [3.6, 0, -90],
      depan_kafe: [-4.7, -1.7, 180], depan_villa: [4.9, -1.8, 180], trotoar: [0, -1.85, 0] },
    areaWarga: [-7.5, -2.35, 7.5, -1.42],
    warga: [
      { di: [-6.2, -1.85, 80], pemeran: 'barista', aksi: [[0, 'jalan', { ke: [-3.2, -1.8], cepat: .8 }], ['+.5', 'jalan', { ke: [-6.2, -1.85], cepat: .8 }]] },
      { di: [5.6, -1.8, -80], pemeran: 'gadis_bali', aksi: [[0, 'jalan', { ke: [2.8, -1.85], cepat: .85 }], ['+.5', 'jalan', { ke: [5.6, -1.8], cepat: .85 }]] },
      { di: [-4.0, -1.98, 180], pemeran: 'pemangku', aksi: [[.2, 'sembah', { dada: 1, lama: 2.2 }], ['+.4', 'jelaskan', { lama: 1.6 }], ['+.4', 'sembah', { dada: 1, lama: 30 }]] },
    ],
  });

  // ---- dunia dulu: jalur tanah petani menembus sawah (sebelum jadi shortcut) ----
  dunia('canggu_dulu', { n: 'Jalur petani sawah Canggu dulu', tag: 'sawah petani jalur tanah kerbau cangkul rice field farmer path old bali',
    cahaya: 'pagi', batas: [-7, -3.2, 7, 3.8], sfx: [], langkah: 'langkah_tanah', bayang: 15,
    dasar: { mat: 'rumput', warna: '#7fae56' },
    lantai: [
      { mat: 'tanah', area: [-17, -0.72, 17, 0.72], warna: '#b89a6a' },
      { mat: 'rumput', area: [-17, -1.15, 17, -0.72], warna: '#8fb04c' },
      { mat: 'rumput', area: [-17, 0.72, 17, 1.15], warna: '#8fb04c' },
    ],
    isi: [
      ['petak_sawah', -5.2, -5.6, 0, { L: 12, D: 7 }, 'sawah1'],
      ['petak_sawah', 5.4, -5.9, 0, { L: 12, D: 7.4 }, 'sawah2'],
      ['petak_sawah', -5.4, 5.4, 0, { L: 12, D: 6.6 }, 'sawah3'],
      ['petak_sawah', 5.8, 5.7, 0, { L: 12, D: 7 }, 'sawah4'],
      ['gunung', -15, -58, 0, { jauh: 1, L: 52, H: 18 }],
      ['kerbau', 2.7, 2.75, -35, { warna: '#57504b' }, 'kerbau1'],
      ['kerbau', -3.6, -3.3, 125, { warna: '#6a6058', s: .92 }, 'kerbau2'],
      ['bale', -4.7, -2.7, 18, {}, 'bale1'],
      ['pohon_kelapa', -7.6, -2.4, 20, { s: 1.2 }],
      ['pohon_kelapa', 7.8, -2.6, 70, { s: 1.3 }],
      ['pohon_kelapa', -9.5, 3.2, 40, { s: 1.15 }],
      ['pohon_kelapa', 10.2, 3.6, 90, { s: 1.25 }],
      ['pohon_kelapa', -1.6, -6.6, 10, { s: 1.05 }],
      ['pohon', 3.4, -3.4, 0, { s: 1.15 }, 'pohon1'],
      ['semak_bulat', -2.2, 1.7, 0, { s: .9 }],
      ['semak_bulat', 6.1, -1.75, 30, { s: 1.0 }],
      ['rumpun', -6.4, 1.6, 0, { s: 1.2 }],
      ['rumpun', 1.2, -1.65, 40, { s: 1.1 }],
      ['rumpun', 8.6, 1.7, 10, { s: 1.0 }],
      ['canang', -4.0, -1.35, 15, { s: 1.2 }, 'canang1'],
      ['tanah_garapan', 0.6, 2.2, 0, { s: 1.2 }, 'garapan1'],
    ],
    titik: { tengah: [0, 0, 0], kiri: [-3.6, 0, 90], kanan: [3.6, 0, -90], sawah: [0.6, 1.6, 0] },
    areaWarga: [-7, -0.55, 7, 0.55],
    warga: [
      { di: [-5.4, 0, 80], pemeran: 'gadis_bali', aksi: [[0, 'jalan', { ke: [5.2, 0], cepat: .75 }], ['+.5', 'jalan', { ke: [-5.4, 0], cepat: .75 }]] },
    ],
  });
};
